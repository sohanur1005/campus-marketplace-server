import { Router } from 'express';
import { ExchangeController } from './exchange.controller.js';
import { protect } from '../../middlewares/auth.middleware.js';
import { verifiedStudentOnly } from '../../middlewares/role.middleware.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import {
  createExchangeSchema,
  counterExchangeSchema,
  exchangeParamsSchema,
} from './exchange.validation.js';

const router = Router();
const controller = new ExchangeController();

router.use(protect);

router
  .route('/')
  .post(verifiedStudentOnly, validateRequest(createExchangeSchema), controller.createExchangeRequest)
  .get(controller.getAllExchanges);

router.get('/:id', validateRequest(exchangeParamsSchema), controller.getExchangeById);

router.post('/:id/accept', verifiedStudentOnly, validateRequest(exchangeParamsSchema), controller.acceptExchange);
router.post('/:id/reject', verifiedStudentOnly, validateRequest(exchangeParamsSchema), controller.rejectExchange);
router.post('/:id/counter', verifiedStudentOnly, validateRequest(counterExchangeSchema), controller.counterExchange);
router.post('/:id/complete', verifiedStudentOnly, validateRequest(exchangeParamsSchema), controller.completeExchange);

export default router;
export { router as exchangeRoutes };
