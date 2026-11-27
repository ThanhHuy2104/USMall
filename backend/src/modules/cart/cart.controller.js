import * as service from './cart.service.js';
import { AppError } from '../../utils/appError.util.js';

// Lấy ID người dùng từ req.user để yêu cầu service đọc giỏ hàng và trả về JSON.
export async function getCart(req, res) {}

// Khung thêm sản phẩm vào giỏ hàng của người dùng hiện tại.
export async function addCartItem(req, res) {}

// Khung đổi số lượng của sản phẩm trong giỏ theo productId.
export async function updateCartItem(req, res) {}

// Khung xóa sản phẩm khỏi giỏ theo productId.
export async function removeCartItem(req, res) {}
