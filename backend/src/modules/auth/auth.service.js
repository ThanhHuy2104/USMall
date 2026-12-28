import bcrypt from 'bcrypt';
import { randomUUID, createHash } from 'node:crypto';

import * as repository from './auth.repository.js';

import { AppError } from '../../utils/appError.util.js';

import {
    signAccessToken,
    signRefreshToken,
    verifyRefreshToken
} from '../../utils/jwt.util.js';

function hashToken(token) {
    return createHash('sha256')
        .update(token)
        .digest('hex');
}

function publicUser(account) {
    return {
        id: account.id,
        email: account.email,
        fullName: account.fullName,
        role: account.role
    };
}

// Giữ nguyên cho bài cá nhân.
export function signup(credentials) {}

// Đăng nhập.
export async function signin(
    credentials,
    previousRefreshToken
) {
    const email = credentials.email.trim().toLowerCase();
    const password = credentials.password;

    if (Buffer.byteLength(password, 'utf8') > 72) {
        throw new AppError(
            'Email hoặc mật khẩu không chính xác.',
            401
        );
    }

    const account = await repository.signin(email);

    if (!account) {
        throw new AppError(
            'Email hoặc mật khẩu không chính xác.',
            401
        );
    }

    const isCorrect = await bcrypt.compare(
        password,
        account.password_hash
    );

    if (!isCorrect) {
        throw new AppError(
            'Email hoặc mật khẩu không chính xác.',
            401
        );
    }

    const sessionId = randomUUID();

    const accessToken = signAccessToken(
        account.id,
        sessionId
    );

    const refreshToken = signRefreshToken(
        account.id,
        sessionId
    );

    await repository.createSession(
        sessionId,
        account.id,
        hashToken(refreshToken),
        previousRefreshToken
            ? hashToken(previousRefreshToken)
            : null
    );

    return {
        user: publicUser(account),
        accessToken,
        refreshToken
    };
}

// Cấp lại access token.
export async function refresh(refreshToken) {
    if (!refreshToken) {
        throw new AppError(
            'Không tìm thấy phiên đăng nhập.',
            401
        );
    }

    let payload;

    try {
        payload = verifyRefreshToken(refreshToken);
    } catch {
        throw new AppError(
            'Phiên đăng nhập hết hạn hoặc không hợp lệ.',
            401
        );
    }

    const user = await repository.refresh(
        payload.sessionId,
        payload.userId,
        hashToken(refreshToken)
    );

    if (!user) {
        throw new AppError(
            'Phiên đăng nhập đã bị thu hồi hoặc hết hạn.',
            401
        );
    }

    const accessToken = signAccessToken(
        user.id,
        payload.sessionId
    );

    return {
        user: publicUser(user),
        accessToken
    };
}

// Kết thúc phiên.
export async function logout(refreshToken) {
    if (!refreshToken) {
        return;
    }

    await repository.logout(
        hashToken(refreshToken)
    );
}