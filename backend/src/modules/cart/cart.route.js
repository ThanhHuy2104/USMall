import { Router } from 'express';
import { protectedAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { addCartItemSchema, updateCartItemSchema } from '../../validators/cart.schema.js';
import * as controller from './cart.controller.js';

const router = Router();

// Xem các sản phẩm trong giỏ hàng của người đang đăng nhập.
router.get('/', protectedAuth, controller.getCart);

// Thêm sản phẩm vào giỏ hàng của mình.
router.post('/items', protectedAuth, validate(addCartItemSchema), controller.addCartItem);

// Đổi số lượng của sản phẩm trong giỏ hàng của mình.
router.patch('/items/:productId', protectedAuth, validate(updateCartItemSchema), controller.updateCartItem);

// Xóa sản phẩm khỏi giỏ hàng của mình.
router.delete('/items/:productId', protectedAuth, controller.removeCartItem);

export default router;
