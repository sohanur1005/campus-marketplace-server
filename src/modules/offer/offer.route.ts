import { Router } from 'express';
import { OfferController } from './offer.controller.js';
import { protect } from '../../middlewares/auth.middleware.js';
import { verifiedStudentOnly } from '../../middlewares/role.middleware.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import {
  createOfferSchema,
  counterOfferSchema,
  offerParamsSchema,
} from './offer.validation.js';

const router = Router();
const controller = new OfferController();

router.use(protect);

router
  .route('/')
  .post(verifiedStudentOnly, validateRequest(createOfferSchema), controller.createOffer)
  .get(controller.getAllOffers);

router.get('/:id', validateRequest(offerParamsSchema), controller.getOfferById);

router.post('/:id/accept', verifiedStudentOnly, validateRequest(offerParamsSchema), controller.acceptOffer);
router.post('/:id/reject', verifiedStudentOnly, validateRequest(offerParamsSchema), controller.rejectOffer);
router.post('/:id/counter', verifiedStudentOnly, validateRequest(counterOfferSchema), controller.counterOffer);
router.post('/:id/cancel', verifiedStudentOnly, validateRequest(offerParamsSchema), controller.cancelOffer);

export default router;
export { router as offerRoutes };
