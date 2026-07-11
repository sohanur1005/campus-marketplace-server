import { Router } from 'express';
import { WishlistController } from './wishlist.controller.js';
import { protect } from '../../middlewares/auth.middleware.js';
import { verifiedStudentOnly } from '../../middlewares/role.middleware.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import { addToWishlistSchema, removeFromWishlistSchema } from './wishlist.validation.js';

const router = Router();
const controller = new WishlistController();

router.use(protect);

router
  .route('/')
  .get(controller.getWishlist)
  .post(verifiedStudentOnly, validateRequest(addToWishlistSchema), controller.addToWishlist);

router
  .route('/:productId')
  .delete(verifiedStudentOnly, validateRequest(removeFromWishlistSchema), controller.removeFromWishlist);

export default router;
export { router as wishlistRoutes };
