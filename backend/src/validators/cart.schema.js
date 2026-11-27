import { z } from 'zod';
import { positiveId } from './common.schema.js';

export const updateCartItemSchema = z.object({
  quantity: z.number().int().min(1).max(4294967295),
});

export const addCartItemSchema = updateCartItemSchema.extend({
  productId: positiveId,
});
