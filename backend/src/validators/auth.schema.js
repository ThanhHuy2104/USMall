import { z } from 'zod';

const email = z.string().trim().max(254).pipe(z.email('Email không hợp lệ'));
const password = z.string().min(1, 'Vui lòng nhập mật khẩu');

export const signInSchema = z.object({ email, password });

export const signUpSchema = signInSchema.extend({
  fullName: z.string().trim().min(1).max(150),
});
