import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware.js';
import { recommendationsSchema } from '../../validators/ai.schema.js';
import * as controller from './ai.controller.js';

const router = Router();

// Gợi ý sản phẩm liên quan hoặc phổ biến cho người xem.
router.post('/recommendations', validate(recommendationsSchema), controller.getRecommendations);

export default router;
