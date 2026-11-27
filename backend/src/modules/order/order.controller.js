import * as service from './order.service.js';
import { AppError } from '../../utils/appError.util.js';

// Chuyển ID người mua cho service để lấy lịch sử đặt hàng và trả về JSON.
export async function listOrders(req, res) {}

// Khung tạo đơn demo từ giỏ hàng của người mua.
export async function placeOrder(req, res) {}

// Khung liệt kê đơn hàng của người dùng hiện tại trong vai trò người bán.
export async function listSales(req, res) {}

// Khung liệt kê đơn hàng trên toàn hệ thống cho quản trị viên.
export async function listAllOrders(req, res) {}

// Khung lấy chi tiết đơn hàng theo orderId.
export async function getOrder(req, res) {}

// Khung cập nhật trạng thái đơn demo từ chờ xác nhận đến đang giao, rồi đã nhận hàng.
export async function updateOrderStatus(req, res) {}
