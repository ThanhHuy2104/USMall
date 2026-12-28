import pool from '../../config/db.js';

// Khung truy vấn thông tin hồ sơ trong bảng users theo ID tài khoản.
export async function getProfile(userId) {}

// Cập nhật thông tin hồ sơ của chính mình.
export async function updateProfile(userId, changes) {}

// Quản trị viên xem danh sách tài khoản.
export async function listUsers() {
    const [rows] = await pool.execute(
        `SELECT id,
                email,
                full_name AS fullName,
                role
         FROM users
         ORDER BY id ASC`
    );

    return rows;
}