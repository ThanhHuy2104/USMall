import pool from '../../config/db.js';

// Khung ghi tài khoản mới vào bảng users.
export async function signup(credentials) {}

// Khung tìm tài khoản theo email để phục vụ đăng nhập.
export async function signin(credentials) {}

// Dùng refresh token để cấp lại access token khi phiên đăng nhập còn hiệu lực.
export async function refresh(refreshToken) {}

// Kết thúc phiên đăng nhập hiện tại.
export async function logout(refreshToken) {}
