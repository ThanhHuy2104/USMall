import * as repository from './product.repository.js';

// Chuyển bộ lọc sản phẩm từ controller sang repository.
export function listProducts(filters) {}

// Người dùng đã đăng nhập xem các sản phẩm mình đã đăng bán.
export function listMyProducts(sellerId) {}

// Xem danh sách danh mục sản phẩm công khai.
export function listCategories() {}

// Quản trị viên tạo danh mục sản phẩm.
export function createCategory(name) {}

// Quản trị viên sửa thông tin danh mục theo mã.
export function updateCategory(categoryId, name) {}

// Quản trị viên xóa danh mục theo mã.
export function deleteCategory(categoryId) {}

// Xem thông tin chi tiết của một sản phẩm công khai theo mã.
export function getProduct(productId) {}

// Người dùng đã đăng nhập đăng bán sản phẩm mới.
export function createProduct(sellerId, product) {}

// Người bán chỉnh sửa thông tin sản phẩm của mình.
export function updateProduct(sellerId, productId, changes) {}

// Ẩn hoặc hiện sản phẩm. Dùng cho người bán quản lý sản phẩm của mình hoặc quản trị viên kiểm duyệt.
export function setProductVisibility(user, productId, isVisible) {}
