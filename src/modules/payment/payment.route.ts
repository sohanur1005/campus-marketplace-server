import { Router } from 'express';
import { PaymentController } from './payment.controller.js';
import { protect } from '../../middlewares/auth.middleware.js';
import { verifiedStudentOnly } from '../../middlewares/role.middleware.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import { createPaymentSchema, paymentParamsSchema } from './payment.validation.js';

const router = Router();
const controller = new PaymentController();

router.use(protect);

router
  .route('/')
  .post(verifiedStudentOnly, validateRequest(createPaymentSchema), controller.createPayment)
  .get(controller.getAllPayments);

router.get('/:id', validateRequest(paymentParamsSchema), controller.getPaymentById);

export default router;
export { router as paymentRoutes };
