import { Router } from 'express';
import { protectedAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { createReviewSchema } from '../../validators/review.schema.js';
import * as controller from './review.controller.js';

const router = Router();

// Xem các đánh giá sản phẩm do người mua gửi.
router.get('/', controller.listReviews);

// Người mua đã đăng nhập gửi đánh giá cho sản phẩm trong đơn đã nhận.
router.post('/', protectedAuth, validate(createReviewSchema), controller.createReview);

export default router;
