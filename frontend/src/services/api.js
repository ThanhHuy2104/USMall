import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    headers: {
        'Content-Type': 'application/json'
    },
    withCredentials: true
});

let pendingRefresh = null;

export function clearStoredSession() {
    sessionStorage.removeItem('accessToken');
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('sessionKey');
}

function getSessionKey() {
    return sessionStorage.getItem('sessionKey');
}

// Làm mới access token bằng refresh cookie.
export function refreshSession() {
    const sessionKey = getSessionKey();

    if (!sessionKey) {
        return Promise.reject(
            new Error('Không có phiên đăng nhập.')
        );
    }

    if (pendingRefresh?.key === sessionKey) {
        return pendingRefresh.promise;
    }

    const promise = api.post('/auth/refresh')
        .then(({ data }) => {
            // Không ghi đè phiên mới bằng kết quả cũ.
            if (getSessionKey() !== sessionKey) {
                throw new Error(
                    'Phiên đăng nhập đã thay đổi.'
                );
            }

            if (!data.accessToken || !data.user) {
                throw new Error(
                    'Dữ liệu phiên không hợp lệ.'
                );
            }

            sessionStorage.setItem(
                'accessToken',
                data.accessToken
            );

            sessionStorage.setItem(
                'user',
                JSON.stringify(data.user)
            );

            window.dispatchEvent(
                new CustomEvent(
                    'auth:refreshed',
                    {
                        detail: {
                            user: data.user,
                            accessToken: data.accessToken
                        }
                    }
                )
            );

            return data;
        })
        .catch((error) => {
            const status = error.response?.status;

            if (
                [400, 401, 403].includes(status) &&
                getSessionKey() === sessionKey
            ) {
                clearStoredSession();

                window.dispatchEvent(
                    new Event('auth:expired')
                );
            }

            throw error;
        })
        .finally(() => {
            if (pendingRefresh?.promise === promise) {
                pendingRefresh = null;
            }
        });

    pendingRefresh = {
        key: sessionKey,
        promise
    };

    return promise;
}

// Gắn access token vào các request.
api.interceptors.request.use((config) => {
    const token =
        sessionStorage.getItem('accessToken');

    const isAuthRequest =
        config.url?.startsWith('/auth/');

    if (token && !isAuthRequest) {
        config.headers.Authorization =
            `Bearer ${token}`;

        config._sessionKey = getSessionKey();
        config._sentToken = token;
    } else {
        config.headers.delete('Authorization');
    }

    return config;
});

// Nếu access token hết hạn, thử làm mới một lần.
api.interceptors.response.use(
    (response) => response,

    async (error) => {
        const config = error.config;

        if (
            error.response?.status !== 401 ||
            !config ||
            config._retry ||
            config.url?.startsWith('/auth/') ||
            !config._sessionKey ||
            config._sessionKey !== getSessionKey()
        ) {
            throw error;
        }

        config._retry = true;

        const currentToken =
            sessionStorage.getItem('accessToken');

        try {
            // Nếu request khác chưa làm mới token,
            // bắt đầu refresh hoặc chờ refresh đang chạy.
            if (currentToken === config._sentToken) {
                await refreshSession();
            }

            if (
                config._sessionKey !== getSessionKey() ||
                !sessionStorage.getItem('accessToken')
            ) {
                throw error;
            }

            return api(config);
        } catch {
            throw error;
        }
    }
);

export default api;