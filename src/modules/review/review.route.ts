import { Router } from 'express';
import { ReviewController } from './review.controller.js';
import { protect } from '../../middlewares/auth.middleware.js';
import { verifiedStudentOnly } from '../../middlewares/role.middleware.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import {
  createReviewSchema,
  updateReviewSchema,
  reviewParamsSchema,
} from './review.validation.js';

const router = Router();
const controller = new ReviewController();

router.use(protect);

router
  .route('/')
  .post(verifiedStudentOnly, validateRequest(createReviewSchema), controller.createReview)
  .get(controller.getAllReviews);

router
  .route('/:id')
  .get(validateRequest(reviewParamsSchema), controller.getReviewById)
  .put(verifiedStudentOnly, validateRequest(updateReviewSchema), controller.updateReview)
  .delete(verifiedStudentOnly, validateRequest(reviewParamsSchema), controller.deleteReview);

export default router;
export { router as reviewRoutes };
