import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware.js';
import { signInSchema, signUpSchema } from '../../validators/auth.schema.js';
import * as controller from './auth.controller.js';

const router = Router();

// Đăng ký tài khoản dùng chung cho việc mua và bán hàng.
router.post('/signup', validate(signUpSchema), controller.signup);

// Đăng nhập bằng thông tin tài khoản để bắt đầu phiên làm việc.
router.post('/signin', validate(signInSchema), controller.signin);

// Dùng refresh token để cấp lại access token khi phiên đăng nhập còn hiệu lực.
router.post('/refresh', controller.refresh);

// Kết thúc phiên đăng nhập hiện tại.
router.post('/logout', controller.logout);

export default router;
