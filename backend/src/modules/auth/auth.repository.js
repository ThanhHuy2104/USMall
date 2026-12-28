import pool from '../../config/db.js';

// Giữ nguyên phần signup dành cho bài cá nhân.
export async function signup(credentials) {}

// Tìm tài khoản theo email.
export async function signin(email) {
    const [rows] = await pool.execute(
        `SELECT id, email, full_name AS fullName,
                password_hash, role
         FROM users
         WHERE email = ?
         LIMIT 1`,
        [email]
    );

    return rows[0] ?? null;
}

// Tạo một phiên đăng nhập trong database.
export async function createSession(
    sessionId,
    userId,
    tokenHash,
    previousTokenHash = null
) {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // Thu hồi phiên cũ của trình duyệt này nếu có.
        if (previousTokenHash) {
            await connection.execute(
                `DELETE FROM auth_sessions
                 WHERE token_hash = ?`,
                [previousTokenHash]
            );
        }

        await connection.execute(
            `INSERT INTO auth_sessions (
                id,
                user_id,
                token_hash,
                expires_at
            )
            VALUES (?, ?, ?, DATE_ADD(
                UTC_TIMESTAMP(), INTERVAL 7 DAY
            ))`,
            [sessionId, userId, tokenHash]
        );

        await connection.commit();
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

// Tìm phiên refresh còn hiệu lực và tài khoản tương ứng.
export async function refresh(
    sessionId,
    userId,
    tokenHash
) {
    const [rows] = await pool.execute(
        `SELECT u.id, u.email,
                u.full_name AS fullName,
                u.role
         FROM auth_sessions AS s
         INNER JOIN users AS u
            ON s.user_id = u.id
         WHERE s.id = ?
           AND s.user_id = ?
           AND s.token_hash = ?
           AND s.expires_at > UTC_TIMESTAMP()
         LIMIT 1`,
        [sessionId, userId, tokenHash]
    );

    return rows[0] ?? null;
}

// Thu hồi phiên hiện tại.
export async function logout(tokenHash) {
    await pool.execute(
        `DELETE FROM auth_sessions
         WHERE token_hash = ?`,
        [tokenHash]
    );
}