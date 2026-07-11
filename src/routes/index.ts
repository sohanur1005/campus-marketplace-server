import { Router } from 'express';
import { authRoutes } from '../modules/auth/auth.route.js';
import { userRoutes } from '../modules/user/user.route.js';
import { universityRoutes } from '../modules/university/university.route.js';
import { departmentRoutes } from '../modules/department/department.route.js';
import { categoryRoutes } from '../modules/category/category.route.js';
import { productRoutes } from '../modules/product/product.route.js';
import { wishlistRoutes } from '../modules/wishlist/wishlist.route.js';
import { recentlyViewedRoutes } from '../modules/recently-viewed/recently-viewed.route.js';
import { offerRoutes } from '../modules/offer/offer.route.js';
import { orderRoutes } from '../modules/order/order.route.js';
import { rentalRoutes } from '../modules/rental/rental.route.js';
import { exchangeRoutes } from '../modules/exchange/exchange.route.js';
import { chatRoutes } from '../modules/chat/chat.route.js';
import { messageRoutes } from '../modules/message/message.route.js';
import { notificationRoutes } from '../modules/notification/notification.route.js';
import { reviewRoutes } from '../modules/review/review.route.js';
import { reportRoutes } from '../modules/report/report.route.js';
import { pickupRoutes } from '../modules/pickup/pickup.route.js';
import { paymentRoutes } from '../modules/payment/payment.route.js';
import { adminRoutes } from '../modules/admin/admin.route.js';

const router = Router();

// Health Check
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Campus Marketplace API is healthy and running.',
  });
});

// Domain Routes mounting
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/universities', universityRoutes);
router.use('/departments', departmentRoutes);
router.use('/categories', categoryRoutes);
router.use('/products', productRoutes);
router.use('/wishlist', wishlistRoutes);
router.use('/recently-viewed', recentlyViewedRoutes);
router.use('/offers', offerRoutes);
router.use('/orders', orderRoutes);
router.use('/rentals', rentalRoutes);
router.use('/exchange', exchangeRoutes);
router.use('/chats', chatRoutes);
router.use('/messages', messageRoutes);
router.use('/notifications', notificationRoutes);
router.use('/reviews', reviewRoutes);
router.use('/reports', reportRoutes);
router.use('/pickups', pickupRoutes);
router.use('/payments', paymentRoutes);
router.use('/admin', adminRoutes);

export default router;
