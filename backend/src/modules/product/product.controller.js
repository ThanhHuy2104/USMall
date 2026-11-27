import * as service from './product.service.js';
import { AppError } from '../../utils/appError.util.js';

// Chuyển tham số tìm kiếm và lọc từ req.query (ví dụ categoryId) cho service, rồi trả kết quả dạng JSON.
export async function listProducts(req, res) {}

// Khung liệt kê sản phẩm do tài khoản hiện tại đăng bán.
export async function listMyProducts(req, res) {}

// Khung lấy danh sách danh mục để hiển thị cho người xem.
export async function listCategories(req, res) {}

// Khung tiếp nhận yêu cầu tạo danh mục của quản trị viên.
export async function createCategory(req, res) {}

// Khung tiếp nhận yêu cầu sửa danh mục theo categoryId.
export async function updateCategory(req, res) {}

// Khung tiếp nhận yêu cầu xóa danh mục theo categoryId.
export async function deleteCategory(req, res) {}

// Khung lấy thông tin chi tiết của sản phẩm theo productId.
export async function getProduct(req, res) {}

// Khung tiếp nhận thông tin sản phẩm người dùng muốn đăng bán.
export async function createProduct(req, res) {}

// Khung tiếp nhận thay đổi của người bán đối với sản phẩm theo productId.
export async function updateProduct(req, res) {}

// Khung tiếp nhận yêu cầu ẩn hoặc hiện sản phẩm theo productId.
export async function setProductVisibility(req, res) {}
