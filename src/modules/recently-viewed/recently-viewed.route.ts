import { Router } from 'express';
import { RecentlyViewedController } from './recently-viewed.controller.js';
import { protect } from '../../middlewares/auth.middleware.js';

const router = Router();
const controller = new RecentlyViewedController();

router.use(protect);

router
  .route('/')
  .get(controller.getRecentlyViewed)
  .delete(controller.clearHistory);

export default router;
export { router as recentlyViewedRoutes };
