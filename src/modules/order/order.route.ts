import { Router } from 'express';
import { OrderController } from './order.controller.js';
import { protect } from '../../middlewares/auth.middleware.js';
import { verifiedStudentOnly } from '../../middlewares/role.middleware.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import { createOrderSchema, orderParamsSchema } from './order.validation.js';

const router = Router();
const controller = new OrderController();

router.use(protect);

router
  .route('/')
  .post(verifiedStudentOnly, validateRequest(createOrderSchema), controller.createOrder)
  .get(controller.getAllOrders);

router.get('/:id', validateRequest(orderParamsSchema), controller.getOrderById);

router.post('/:id/cancel', verifiedStudentOnly, validateRequest(orderParamsSchema), controller.cancelOrder);
router.post('/:id/complete', verifiedStudentOnly, validateRequest(orderParamsSchema), controller.completeOrder);

export default router;
export { router as orderRoutes };
