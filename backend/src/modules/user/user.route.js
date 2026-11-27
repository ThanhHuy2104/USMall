import { Router } from 'express';
import { protectedAuth, adminRole } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { updateProfileSchema } from '../../validators/user.schema.js';
import * as controller from './user.controller.js';

const router = Router();

// Xem hồ sơ của tài khoản đang đăng nhập.
router.get('/me', protectedAuth, controller.getProfile);

// Cập nhật thông tin hồ sơ của chính mình.
router.patch('/me', protectedAuth, validate(updateProfileSchema), controller.updateProfile);

// Quản trị viên xem danh sách tài khoản.
router.get('/', protectedAuth, adminRole, controller.listUsers);

export default router;
