import { Router } from 'express';
import { PickupController } from './pickup.controller.js';
import { protect } from '../../middlewares/auth.middleware.js';
import { verifiedStudentOnly } from '../../middlewares/role.middleware.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import {
  createPickupSchema,
  updatePickupSchema,
  pickupParamsSchema,
} from './pickup.validation.js';

const router = Router();
const controller = new PickupController();

router.use(protect);

router
  .route('/')
  .post(verifiedStudentOnly, validateRequest(createPickupSchema), controller.createPickupSchedule)
  .get(controller.getAllPickupSchedules);

router
  .route('/:id')
  .get(validateRequest(pickupParamsSchema), controller.getPickupScheduleById)
  .put(verifiedStudentOnly, validateRequest(updatePickupSchema), controller.updatePickupSchedule);

export default router;
export { router as pickupRoutes };
