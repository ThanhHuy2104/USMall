import { Router } from 'express';
import authRoutes from '../modules/auth/auth.route.js';
import productRoutes from '../modules/product/product.route.js';
import userRoutes from '../modules/user/user.route.js';
import reviewRoutes from '../modules/review/review.route.js';
import cartRoutes from '../modules/cart/cart.route.js';
import aiRoutes from '../modules/ai/ai.route.js';
import orderRoutes from '../modules/order/order.route.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/users', userRoutes);
router.use('/reviews', reviewRoutes);
router.use('/cart', cartRoutes);
router.use('/ai', aiRoutes);
router.use('/orders', orderRoutes);

export default router;
