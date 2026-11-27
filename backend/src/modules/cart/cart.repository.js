import pool from '../../config/db.js';

// Khung truy vấn các dòng cart_items theo người dùng.
export async function getCart(userId) {}

// Thêm sản phẩm vào giỏ hàng của mình.
export async function addCartItem(userId, productId, quantity) {}

// Đổi số lượng của sản phẩm trong giỏ hàng của mình.
export async function updateCartItem(userId, productId, quantity) {}

// Xóa sản phẩm khỏi giỏ hàng của mình.
export async function removeCartItem(userId, productId) {}
