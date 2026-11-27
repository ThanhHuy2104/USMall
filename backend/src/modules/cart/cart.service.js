import * as repository from './cart.repository.js';

// Truyền userId cho repository để lấy giỏ hàng của người dùng đó.
export function getCart(userId) {}

// Thêm sản phẩm vào giỏ hàng của mình.
export function addCartItem(userId, productId, quantity) {}

// Đổi số lượng của sản phẩm trong giỏ hàng của mình.
export function updateCartItem(userId, productId, quantity) {}

// Xóa sản phẩm khỏi giỏ hàng của mình.
export function removeCartItem(userId, productId) {}
