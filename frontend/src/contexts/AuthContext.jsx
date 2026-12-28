import {
    createContext,
    useCallback,
    useEffect,
    useState
} from 'react';

import { toast } from 'sonner';

import {
    signin,
    logout
} from '../features/auth/services/auth.service.js';

import {
    clearStoredSession,
    refreshSession
} from '../services/api.js';

export const AuthContext = createContext(null);

const emptySession = {
    user: null,
    accessToken: null
};

function readStoredSession() {
    try {
        const accessToken =
            sessionStorage.getItem('accessToken');

        const rawUser =
            sessionStorage.getItem('user');

        const sessionKey =
            sessionStorage.getItem('sessionKey');

        const user = rawUser
            ? JSON.parse(rawUser)
            : null;

        if (
            accessToken &&
            user?.id &&
            sessionKey
        ) {
            return {
                user,
                accessToken
            };
        }
    } catch {
        // Xử lý dữ liệu sessionStorage bị sai.
    }

    clearStoredSession();

    return emptySession;
}

export function AuthProvider({ children }) {
    const [session, setSession] = useState(
        readStoredSession
    );

    const [isLoading, setIsLoading] = useState(
        () => Boolean(session.accessToken)
    );

    const clearSession = useCallback(() => {
        clearStoredSession();

        setSession(emptySession);
    }, []);

    useEffect(() => {
        let active = true;

        function handleExpire() {
            clearSession();

            toast.warning(
                'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
            );
        }

        function handleRefreshed(event) {
            const { user, accessToken } =
                event.detail;

            setSession({
                user,
                accessToken
            });
        }

        window.addEventListener(
            'auth:expired',
            handleExpire
        );

        window.addEventListener(
            'auth:refreshed',
            handleRefreshed
        );

        async function restoreSession() {
            try {
                if (
                    sessionStorage.getItem(
                        'sessionKey'
                    )
                ) {
                    await refreshSession();
                }
            } catch (error) {
                const status =
                    error.response?.status;

                if (
                    active &&
                    ![400, 401, 403].includes(status)
                ) {
                    toast.warning(
                        'Chưa thể kiểm tra phiên đăng nhập. Vui lòng kiểm tra kết nối.'
                    );
                }
            } finally {
                if (active) {
                    setIsLoading(false);
                }
            }
        }

        restoreSession();

        return () => {
            active = false;

            window.removeEventListener(
                'auth:expired',
                handleExpire
            );

            window.removeEventListener(
                'auth:refreshed',
                handleRefreshed
            );
        };
    }, [clearSession]);

    async function SignIn(credentials) {
        const result = await signin(credentials);

        const { user, accessToken } = result;

        if (!user || !accessToken) {
            throw new Error(
                'Phản hồi đăng nhập không hợp lệ.'
            );
        }

        sessionStorage.setItem(
            'sessionKey',
            crypto.randomUUID()
        );

        sessionStorage.setItem(
            'accessToken',
            accessToken
        );

        sessionStorage.setItem(
            'user',
            JSON.stringify(user)
        );

        setSession({
            user,
            accessToken
        });

        return user;
    }

    async function Logout() {
        await logout();

        clearSession();
    }

    const value = {
        user: session.user,
        accessToken: session.accessToken,

        isAuthenticated: Boolean(
            session.user && session.accessToken
        ),

        isLoading,

        SignIn,

        Logout
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}