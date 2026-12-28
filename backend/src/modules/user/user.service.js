import * as repository from './user.repository.js';

// Truyền userId cho repository để lấy hồ sơ tài khoản tương ứng.
export function getProfile(userId) {}

// Cập nhật thông tin hồ sơ của chính mình.
export function updateProfile(userId, changes) {}

// Quản trị viên xem danh sách tài khoản.
export function listUsers() {
    return repository.listUsers();
}