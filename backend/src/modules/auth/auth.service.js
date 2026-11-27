import * as repository from './auth.repository.js';

// Chuyển dữ liệu đăng ký cho repository để tạo tài khoản.
export function signup(credentials) {}

// Chuyển thông tin đăng nhập cho repository để tra cứu tài khoản.
export function signin(credentials) {}

// Dùng refresh token để cấp lại access token khi phiên đăng nhập còn hiệu lực.
export function refresh(refreshToken) {}

// Kết thúc phiên đăng nhập hiện tại.
export function logout(refreshToken) {}
