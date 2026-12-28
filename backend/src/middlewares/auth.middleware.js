import { verifyAccessToken } from '../utils/jwt.util.js';
import db from '../config/db.js';
import { AppError } from '../utils/appError.util.js';

export const protectedAuth = async (
    req,
    res,
    next
) => {
    try {
        const authorization =
            req.headers.authorization;

        const match = authorization?.match(
            /^Bearer\s+(\S+)$/i
        );

        if (!match) {
            return next(
                new AppError(
                    'Vui lòng đăng nhập.',
                    401
                )
            );
        }

        const token = match[1];

        let payload;

        try {
            payload = verifyAccessToken(token);
        } catch {
            return next(
                new AppError(
                    'Access token hết hạn hoặc không hợp lệ.',
                    401
                )
            );
        }

        const [rows] = await db.execute(
            `SELECT u.id, u.email,
                    u.full_name AS fullName,
                    u.role
             FROM users AS u

             INNER JOIN auth_sessions AS s
                ON s.user_id = u.id

             WHERE u.id = ?
               AND s.id = ?
               AND s.expires_at > UTC_TIMESTAMP()

             LIMIT 1`,
            [
                payload.userId,
                payload.sessionId
            ]
        );

        if (rows.length === 0) {
            return next(
                new AppError(
                    'Tài khoản hoặc phiên đăng nhập không còn hợp lệ.',
                    401
                )
            );
        }

        req.user = rows[0];
        req.userId = rows[0].id;
        req.sessionId = payload.sessionId;

        next();
    } catch (error) {
        next(error);
    }
};

export const adminRole = (
    req,
    res,
    next
) => {
    if (!req.user) {
        return next(
            new AppError(
                'Vui lòng đăng nhập.',
                401
            )
        );
    }

    if (req.user.role !== 'ADMIN') {
        return next(
            new AppError(
                'Bạn không có quyền quản trị.',
                403
            )
        );
    }

    next();
};