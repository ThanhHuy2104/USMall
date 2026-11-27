import { Router } from 'express';
import { protectedAuth, adminRole } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import {
  categorySchema,
  createProductSchema,
  updateProductSchema,
  setProductVisibilitySchema,
} from '../../validators/product.schema.js';
import * as controller from './product.controller.js';

const router = Router();

// Xem danh sách sản phẩm công khai, tìm theo tên hoặc lọc theo danh mục.
router.get('/', controller.listProducts);

// Người dùng đã đăng nhập xem các sản phẩm mình đã đăng bán.
router.get('/mine', protectedAuth, controller.listMyProducts);

// Xem danh sách danh mục sản phẩm công khai.
router.get('/categories', controller.listCategories);

// Quản trị viên tạo danh mục sản phẩm.
router.post('/categories', protectedAuth, adminRole, validate(categorySchema), controller.createCategory);

// Quản trị viên sửa thông tin danh mục theo mã.
router.patch('/categories/:categoryId', protectedAuth, adminRole, validate(categorySchema), controller.updateCategory);

// Quản trị viên xóa danh mục theo mã.
router.delete('/categories/:categoryId', protectedAuth, adminRole, controller.deleteCategory);

// Xem thông tin chi tiết của một sản phẩm công khai theo mã.
router.get('/:productId', controller.getProduct);

// Người dùng đã đăng nhập đăng bán sản phẩm mới.
router.post('/', protectedAuth, validate(createProductSchema), controller.createProduct);

// Người bán chỉnh sửa thông tin sản phẩm của mình.
router.patch('/:productId', protectedAuth, validate(updateProductSchema), controller.updateProduct);

// Ẩn hoặc hiện sản phẩm. Dùng cho người bán quản lý sản phẩm của mình hoặc quản trị viên kiểm duyệt.
router.patch('/:productId/visibility', protectedAuth, validate(setProductVisibilitySchema), controller.setProductVisibility);

export default router;
