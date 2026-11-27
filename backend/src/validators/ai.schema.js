import { z } from 'zod';
import { positiveId } from './common.schema.js';

// Có thể bỏ bộ lọc để yêu cầu gợi ý sản phẩm phổ biến.
export const recommendationsSchema = z.object({
  productId: positiveId.optional(),
  categoryId: positiveId.optional(),
}).default({});
