import pool from '../../config/db.js';

// Khung truy vấn danh sách sản phẩm theo bộ lọc, chẳng hạn products.category_id.
export async function listProducts(filters) {}

// Người dùng đã đăng nhập xem các sản phẩm mình đã đăng bán.
export async function listMyProducts(sellerId) {}

// Xem danh sách danh mục sản phẩm công khai.
export async function listCategories() {}

// Quản trị viên tạo danh mục sản phẩm.
export async function createCategory(name) {}

// Quản trị viên sửa thông tin danh mục theo mã.
export async function updateCategory(categoryId, name) {}

// Quản trị viên xóa danh mục theo mã.
export async function deleteCategory(categoryId) {}

// Xem thông tin chi tiết của một sản phẩm công khai theo mã.
export async function getProduct(productId) {}

// Người dùng đã đăng nhập đăng bán sản phẩm mới.
export async function createProduct(sellerId, product) {}

// Người bán chỉnh sửa thông tin sản phẩm của mình.
export async function updateProduct(sellerId, productId, changes) {}

// Ẩn hoặc hiện sản phẩm. Dùng cho người bán quản lý sản phẩm của mình hoặc quản trị viên kiểm duyệt.
export async function setProductVisibility(user, productId, isVisible) {}
