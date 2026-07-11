import { Router } from 'express';
import { NotificationController } from './notification.controller.js';
import { protect } from '../../middlewares/auth.middleware.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import { notificationParamsSchema } from './notification.validation.js';

const router = Router();
const controller = new NotificationController();

router.use(protect);

router.route('/').get(controller.getMyNotifications);
router.post('/mark-all-read', controller.markAllRead);

router
  .route('/:id')
  .patch(validateRequest(notificationParamsSchema), controller.markRead)
  .delete(validateRequest(notificationParamsSchema), controller.deleteNotification);

export default router;
export { router as notificationRoutes };
