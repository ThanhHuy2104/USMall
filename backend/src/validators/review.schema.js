import { z } from 'zod';
import { positiveId } from './common.schema.js';

export const createReviewSchema = z.object({
  orderItemId: positiveId,
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().nullish(),
});
