import * as service from './auth.service.js';

const REFRESH_COOKIE = 'usmall_refresh';

const cookieOptions = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/auth'
});

const REFRESH_MAX_AGE =
    7 * 24 * 60 * 60 * 1000;

// Giữ nguyên cho bài tập cá nhân.
export async function signup(req, res) {}

// POST /api/auth/signin
export async function signin(req, res) {
    const result = await service.signin(
        req.body,
        req.cookies[REFRESH_COOKIE]
    );

    res.cookie(
        REFRESH_COOKIE,
        result.refreshToken,
        {
            ...cookieOptions(),
            maxAge: REFRESH_MAX_AGE
        }
    );

    return res.status(200).json({
        message: 'Đăng nhập thành công.',
        user: result.user,
        accessToken: result.accessToken
    });
}

// POST /api/auth/refresh
export async function refresh(req, res) {
    const result = await service.refresh(
        req.cookies[REFRESH_COOKIE]
    );

    return res.status(200).json(result);
}

// POST /api/auth/logout
export async function logout(req, res) {
    await service.logout(
        req.cookies[REFRESH_COOKIE]
    );

    res.clearCookie(
        REFRESH_COOKIE,
        cookieOptions()
    );

    return res.status(200).json({
        message: 'Đăng xuất thành công.'
    });
}