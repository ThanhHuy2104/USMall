import jwt from 'jsonwebtoken';
import 'dotenv/config';

export function assertJwtConfig() {
    const accessSecret = process.env.ACCESS_TOKEN_SECRET;
    const refreshSecret = process.env.JWT_REFRESH_SECRET;

    if (
        !accessSecret ||
        !refreshSecret ||
        accessSecret.length < 32 ||
        refreshSecret.length < 32 ||
        accessSecret === refreshSecret
    ) {
        throw new Error(
            'Vui lòng cấu hình hai JWT secret khác nhau, mỗi secret ít nhất 32 ký tự.'
        );
    }
}

export function signAccessToken(userId, sessionId) {
    return jwt.sign(
        {
            userId,
            sessionId,
            tokenType: 'access'
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            algorithm: 'HS256',
            expiresIn: '15m'
        }
    );
}

export function signRefreshToken(userId, sessionId) {
    return jwt.sign(
        {
            userId,
            sessionId,
            tokenType: 'refresh'
        },
        process.env.JWT_REFRESH_SECRET,
        {
            algorithm: 'HS256',
            expiresIn: '7d'
        }
    );
}

export function verifyAccessToken(token) {
    const payload = jwt.verify(
        token,
        process.env.ACCESS_TOKEN_SECRET,
        { algorithms: ['HS256'] }
    );

    if (
        payload.tokenType !== 'access' ||
        !Number.isInteger(payload.userId) ||
        typeof payload.sessionId !== 'string'
    ) {
        throw new Error('Access token không hợp lệ');
    }

    return payload;
}

export function verifyRefreshToken(token) {
    const payload = jwt.verify(
        token,
        process.env.JWT_REFRESH_SECRET,
        { algorithms: ['HS256'] }
    );

    if (
        payload.tokenType !== 'refresh' ||
        !Number.isInteger(payload.userId) ||
        typeof payload.sessionId !== 'string'
    ) {
        throw new Error('Refresh token không hợp lệ');
    }

    return payload;
}