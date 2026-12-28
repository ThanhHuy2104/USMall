import * as service from './user.service.js';
import { AppError } from '../../utils/appError.util.js';

// Lấy ID của tài khoản đang đăng nhập, gọi service và trả hồ sơ dưới dạng JSON.
export async function getProfile(req, res) {}

// Khung cập nhật hồ sơ của tài khoản đang đăng nhập.
export async function updateProfile(req, res) {}

// Khung liệt kê tài khoản cho quản trị viên.
export async function listUsers(req, res) {
    const users = await service.listUsers();

    return res.status(200).json({
        users
    });
}