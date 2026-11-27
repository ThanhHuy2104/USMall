import * as repository from './order.repository.js';

// Dùng userId của người mua để yêu cầu repository lấy danh sách đơn đã đặt.
export function listOrders(userId) {}

// Người mua đặt đơn demo từ giỏ hàng. Đơn mới mặc định ở trạng thái chờ xác nhận.
export function placeOrder(buyerId, shippingDetails) {}

// Người bán xem các đơn chứa sản phẩm mình bán.
export function listSales(sellerId) {}

// Quản trị viên xem tất cả đơn hàng trên hệ thống.
export function listAllOrders() {}

// Xem chi tiết một đơn theo mã. Route yêu cầu đăng nhập.
export function getOrder(user, orderId) {}

// Cập nhật trạng thái đơn demo theo thứ tự chờ xác nhận → đang giao hàng → đã nhận hàng. Route yêu cầu đăng nhập.
export function updateOrderStatus(user, orderId, status) {}
