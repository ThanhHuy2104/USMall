import * as service from './product.service.js';
import { AppError } from '../../utils/appError.util.js';
import {
  positiveIdParam,
  listProductsQuerySchema,
  listMyProductsQuerySchema,
} from '../../validators/product.schema.js';

function parseOrThrow(schema, input, fallbackMessage) {
  const result = schema.safeParse(input);
  if (!result.success) {
    const message = result.error.issues.map((issue) => issue.message).join('; ') || fallbackMessage;
    throw new AppError(message, 400);
  }
  return result.data;
}

// Chuyển tham số tìm kiếm và lọc từ req.query cho service, rồi trả kết quả dạng JSON.
export async function listProducts(req, res) {
  const filters = parseOrThrow(listProductsQuerySchema, req.query, 'Tham số tìm kiếm sản phẩm không hợp lệ.');
  const result = await service.listProducts(filters);
  return res.status(200).json(result);
}

// Liệt kê sản phẩm do tài khoản hiện tại đăng bán.
export async function listMyProducts(req, res) {
  const filters = parseOrThrow(listMyProductsQuerySchema, req.query, 'Tham số lọc sản phẩm không hợp lệ.');
  const result = await service.listMyProducts(req.userId, filters);
  return res.status(200).json(result);
}

// Lấy danh sách danh mục để hiển thị cho người xem.
export async function listCategories(req, res) {
  const categories = await service.listCategories();
  return res.status(200).json({ categories });
}

// Tiếp nhận yêu cầu tạo danh mục của quản trị viên.
export async function createCategory(req, res) {
  const category = await service.createCategory(req.body.name);
  return res.status(201).json({
    message: 'Tạo danh mục thành công.',
    category,
  });
}

// Tiếp nhận yêu cầu sửa danh mục theo categoryId.
export async function updateCategory(req, res) {
  const categoryId = parseOrThrow(positiveIdParam, req.params.categoryId, 'Mã danh mục không hợp lệ.');
  const category = await service.updateCategory(categoryId, req.body.name);
  return res.status(200).json({
    message: 'Cập nhật danh mục thành công.',
    category,
  });
}

// Tiếp nhận yêu cầu xóa danh mục theo categoryId.
export async function deleteCategory(req, res) {
  const categoryId = parseOrThrow(positiveIdParam, req.params.categoryId, 'Mã danh mục không hợp lệ.');
  const result = await service.deleteCategory(categoryId);
  return res.status(200).json({
    message: 'Xóa danh mục thành công.',
    ...result,
  });
}

// Lấy thông tin chi tiết của sản phẩm theo productId.
export async function getProduct(req, res) {
  const productId = parseOrThrow(positiveIdParam, req.params.productId, 'Mã sản phẩm không hợp lệ.');
  const product = await service.getProduct(productId);
  return res.status(200).json({ product });
}

// Tiếp nhận thông tin sản phẩm người dùng muốn đăng bán.
export async function createProduct(req, res) {
  const product = await service.createProduct(req.userId, req.body);
  return res.status(201).json({
    message: 'Đăng bán sản phẩm thành công.',
    product,
  });
}

// Tiếp nhận thay đổi của người bán đối với sản phẩm theo productId.
export async function updateProduct(req, res) {
  const productId = parseOrThrow(positiveIdParam, req.params.productId, 'Mã sản phẩm không hợp lệ.');
  const product = await service.updateProduct(req.userId, productId, req.body);
  return res.status(200).json({
    message: 'Cập nhật sản phẩm thành công.',
    product,
  });
}

// Tiếp nhận yêu cầu ẩn hoặc hiện sản phẩm theo productId.
export async function setProductVisibility(req, res) {
  const productId = parseOrThrow(positiveIdParam, req.params.productId, 'Mã sản phẩm không hợp lệ.');
  const product = await service.setProductVisibility(req.user, productId, req.body.isVisible);
  return res.status(200).json({
    message: req.body.isVisible ? 'Đã hiển thị sản phẩm.' : 'Đã ẩn sản phẩm.',
    product,
  });
}
