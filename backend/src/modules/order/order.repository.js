import pool from '../../config/db.js';

// Khung truy vấn lịch sử đơn mua theo orders.buyer_id.
export async function listOrders(userId) {}

// Người mua đặt đơn demo từ giỏ hàng. Đơn mới mặc định ở trạng thái chờ xác nhận.
export async function placeOrder(buyerId, shippingDetails) {}

// Người bán xem các đơn chứa sản phẩm mình bán.
export async function listSales(sellerId) {}

// Quản trị viên xem tất cả đơn hàng trên hệ thống.
export async function listAllOrders() {}

// Xem chi tiết một đơn theo mã. Route yêu cầu đăng nhập.
export async function getOrder(user, orderId) {}

// Cập nhật trạng thái đơn demo theo thứ tự chờ xác nhận → đang giao hàng → đã nhận hàng. Route yêu cầu đăng nhập.
export async function updateOrderStatus(user, orderId, status) {}
