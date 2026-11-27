import { z } from 'zod';

export const placeOrderSchema = z.object({
  recipientName: z.string().trim().min(1).max(150),
  recipientPhone: z.string().trim().min(1).max(25),
  shippingAddress: z.string().trim().min(1).max(500),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(['PENDING', 'SHIPPING', 'DELIVERED']),
});
