import * as repository from './review.repository.js';

// Chuyển bộ lọc đánh giá sang repository để lấy danh sách tương ứng.
export function listReviews(filters) {}

// Người mua đã đăng nhập gửi đánh giá cho sản phẩm trong đơn đã nhận.
export function createReview(buyerId, orderItemId, rating, comment) {}
