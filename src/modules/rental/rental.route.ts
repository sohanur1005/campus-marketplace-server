import { Router } from 'express';
import { RentalController } from './rental.controller.js';
import { protect } from '../../middlewares/auth.middleware.js';
import { verifiedStudentOnly } from '../../middlewares/role.middleware.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import { createRentalSchema, rentalParamsSchema } from './rental.validation.js';

const router = Router();
const controller = new RentalController();

router.use(protect);

router
  .route('/')
  .post(verifiedStudentOnly, validateRequest(createRentalSchema), controller.createRentalRequest)
  .get(controller.getAllRentals);

router.get('/:id', validateRequest(rentalParamsSchema), controller.getRentalById);

router.post('/:id/approve', verifiedStudentOnly, validateRequest(rentalParamsSchema), controller.approveRental);
router.post('/:id/reject', verifiedStudentOnly, validateRequest(rentalParamsSchema), controller.rejectRental);
router.post('/:id/return', verifiedStudentOnly, validateRequest(rentalParamsSchema), controller.returnRental);

export default router;
export { router as rentalRoutes };
