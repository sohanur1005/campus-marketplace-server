import { Router } from 'express';
import { AdminController } from './admin.controller.js';
import { protect } from '../../middlewares/auth.middleware.js';
import { restrictTo } from '../../middlewares/role.middleware.js';

const router = Router();
const controller = new AdminController();

router.use(protect);
router.use(restrictTo('ADMIN', 'SUPER_ADMIN'));

router.get('/stats', controller.getDashboardStats);
router.get('/audit-logs', controller.getAuditLogs);
router.get('/activity-logs', controller.getActivityLogs);

export default router;
export { router as adminRoutes };
