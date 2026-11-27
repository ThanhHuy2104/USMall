import { z } from 'zod';
import { positiveId } from './common.schema.js';

export const categorySchema = z.object({
  name: z.string().trim().min(1).max(120),
});

export const createProductSchema = z.object({
  name: z.string().trim().min(1).max(200),
  categoryId: positiveId,
  price: z.number().min(0).max(999999999999.99).multipleOf(0.01),
  stock: z.number().int().min(0).max(4294967295).optional(),
  description: z.string().trim().nullish(),
  imageUrl: z.string().trim().max(2048).nullish(),
});

export const updateProductSchema = createProductSchema.partial().refine(
  (changes) => Object.keys(changes).length > 0,
  'Vui lòng cung cấp ít nhất một trường sản phẩm cần sửa',
);

export const setProductVisibilitySchema = z.object({
  isVisible: z.boolean(),
});
