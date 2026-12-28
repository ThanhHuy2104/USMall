import * as repository from './product.repository.js';
import { AppError } from '../../utils/appError.util.js';

function normalizeAndValidateImageUrl(imageUrl) {
  if (imageUrl === undefined) return undefined;
  if (imageUrl === null || imageUrl === '') return '';

  const trimmed = String(imageUrl).trim();
  if (trimmed === '') return '';

  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed;
    }
  } catch {
    // Fall through to AppError below.
  }

  throw new AppError('Đường dẫn hình ảnh phải bắt đầu bằng http://, https:// hoặc /.', 400);
}

// Chuyển bộ lọc sản phẩm từ controller sang repository.
export async function listProducts(filters) {
  return repository.listProducts(filters);
}

// Người dùng đã đăng nhập xem các sản phẩm mình đã đăng bán.
export async function listMyProducts(sellerId, filters) {
  return repository.listMyProducts(sellerId, filters);
}

// Xem danh sách danh mục sản phẩm công khai.
export async function listCategories() {
  return repository.listCategories();
}

// Quản trị viên tạo danh mục sản phẩm.
export async function createCategory(name) {
  try {
    return await repository.createCategory(name);
  } catch (error) {
    if (error?.code === 'ER_DUP_ENTRY') {
      throw new AppError('Tên danh mục đã tồn tại.', 409);
    }
    throw error;
  }
}

// Quản trị viên sửa thông tin danh mục theo mã.
export async function updateCategory(categoryId, name) {
  const existing = await repository.findCategoryById(categoryId);
  if (!existing) {
    throw new AppError('Không tìm thấy danh mục.', 404);
  }

  try {
    return await repository.updateCategory(categoryId, name);
  } catch (error) {
    if (error?.code === 'ER_DUP_ENTRY') {
      throw new AppError('Tên danh mục đã tồn tại.', 409);
    }
    throw error;
  }
}

// Quản trị viên xóa danh mục theo mã.
export async function deleteCategory(categoryId) {
  const existing = await repository.findCategoryById(categoryId);
  if (!existing) {
    throw new AppError('Không tìm thấy danh mục.', 404);
  }

  const productCount = await repository.countProductsByCategoryId(categoryId);
  if (productCount > 0) {
    throw new AppError('Không thể xóa danh mục đang có sản phẩm thuộc danh mục này.', 409);
  }

  try {
    await repository.deleteCategory(categoryId);
    return { deletedCategoryId: categoryId };
  } catch (error) {
    if (error?.code === 'ER_ROW_IS_REFERENCED_2') {
      throw new AppError('Không thể xóa danh mục đang có sản phẩm thuộc danh mục này.', 409);
    }
    throw error;
  }
}

// Xem thông tin chi tiết của một sản phẩm công khai theo mã.
export async function getProduct(productId) {
  const product = await repository.getProduct(productId);
  if (!product) {
    throw new AppError('Không tìm thấy sản phẩm.', 404);
  }

  return product;
}

// Người dùng đã đăng nhập đăng bán sản phẩm mới.
export async function createProduct(sellerId, product) {
  const category = await repository.findCategoryById(product.categoryId);
  if (!category) {
    throw new AppError('Không tìm thấy danh mục sản phẩm.', 404);
  }

  const safeImageUrl = normalizeAndValidateImageUrl(product.imageUrl);

  return repository.createProduct(sellerId, {
    ...product,
    description: product.description ?? '',
    imageUrl: safeImageUrl ?? '',
    stock: product.stock ?? 0,
  });
}

// Người bán chỉnh sửa thông tin sản phẩm của mình.
export async function updateProduct(sellerId, productId, changes) {
  const existing = await repository.findProductById(productId);
  if (!existing) {
    throw new AppError('Không tìm thấy sản phẩm.', 404);
  }

  if (existing.sellerId !== sellerId) {
    throw new AppError('Bạn không có quyền chỉnh sửa sản phẩm này.', 403);
  }

  if (changes.categoryId !== undefined) {
    const category = await repository.findCategoryById(changes.categoryId);
    if (!category) {
      throw new AppError('Không tìm thấy danh mục sản phẩm.', 404);
    }
  }

  const payload = { ...changes };
  if (Object.prototype.hasOwnProperty.call(changes, 'imageUrl')) {
    payload.imageUrl = normalizeAndValidateImageUrl(changes.imageUrl);
  }

  const updated = await repository.updateProduct(sellerId, productId, payload);
  if (!updated) {
    throw new AppError('Không thể cập nhật sản phẩm.', 404);
  }

  return updated;
}

// Ẩn hoặc hiện sản phẩm. Dùng cho người bán quản lý sản phẩm của mình hoặc quản trị viên kiểm duyệt.
export async function setProductVisibility(user, productId, isVisible) {
  const existing = await repository.findProductById(productId);
  if (!existing) {
    throw new AppError('Không tìm thấy sản phẩm.', 404);
  }

  const isOwner = existing.sellerId === user.id;
  const isAdmin = user.role === 'ADMIN';
  if (!isOwner && !isAdmin) {
    throw new AppError('Bạn không có quyền thay đổi trạng thái hiển thị của sản phẩm này.', 403);
  }

  const updated = await repository.setProductVisibility(user, productId, isVisible);
  if (!updated) {
    throw new AppError('Không tìm thấy sản phẩm.', 404);
  }

  return updated;
}
