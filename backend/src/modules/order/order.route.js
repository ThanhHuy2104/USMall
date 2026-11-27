import { Router } from 'express';
import { protectedAuth, adminRole } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { placeOrderSchema, updateOrderStatusSchema } from '../../validators/order.schema.js';
import * as controller from './order.controller.js';

const router = Router();

// Người mua xem danh sách đơn hàng mình đã đặt.
router.get('/', protectedAuth, controller.listOrders);

// Người mua đặt đơn demo từ giỏ hàng. Đơn mới mặc định ở trạng thái chờ xác nhận.
router.post('/', protectedAuth, validate(placeOrderSchema), controller.placeOrder);

// Người bán xem các đơn chứa sản phẩm mình bán.
router.get('/sales', protectedAuth, controller.listSales);

// Quản trị viên xem tất cả đơn hàng trên hệ thống.
router.get('/all', protectedAuth, adminRole, controller.listAllOrders);

// Xem chi tiết một đơn theo mã. Route yêu cầu đăng nhập.
router.get('/:orderId', protectedAuth, controller.getOrder);

// Cập nhật trạng thái đơn demo theo thứ tự chờ xác nhận → đang giao hàng → đã nhận hàng. Route yêu cầu đăng nhập.
router.patch('/:orderId/status', protectedAuth, validate(updateOrderStatusSchema), controller.updateOrderStatus);

export default router;
