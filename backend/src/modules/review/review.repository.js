import pool from '../../config/db.js';

// Khung truy vấn đánh giá theo bộ lọc. Liên kết order_items để xác định sản phẩm.
export async function listReviews(filters) {}

// Người mua đã đăng nhập gửi đánh giá cho sản phẩm trong đơn đã nhận.
export async function createReview(buyerId, orderItemId, rating, comment) {}
