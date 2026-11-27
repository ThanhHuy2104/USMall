import * as service from './auth.service.js';
import { AppError } from '../../utils/appError.util.js';

// Chuyển thông tin đăng ký từ req.body đến service và trả kết quả dạng JSON.
export async function signup(req, res) {}

// Chuyển thông tin đăng nhập từ req.body đến service và trả kết quả dạng JSON.
export async function signin(req, res) {}

// Khung cấp lại access token bằng refresh token.
export async function refresh(req, res) {}

// Khung kết thúc phiên đăng nhập hiện tại.
export async function logout(req, res) {}
