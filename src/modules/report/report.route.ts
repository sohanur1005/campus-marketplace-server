import { Router } from 'express';
import { ReportController } from './report.controller.js';
import { protect } from '../../middlewares/auth.middleware.js';
import { restrictTo, verifiedStudentOnly } from '../../middlewares/role.middleware.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import {
  createReportSchema,
  resolveReportSchema,
  reportParamsSchema,
} from './report.validation.js';

const router = Router();
const controller = new ReportController();

router.use(protect);

// Users can submit reports
router.post('/', verifiedStudentOnly, validateRequest(createReportSchema), controller.createReport);

// Moderator/Admin reports endpoints
router.get('/', restrictTo('ADMIN', 'SUPER_ADMIN'), controller.getAllReports);
router.get('/:id', restrictTo('ADMIN', 'SUPER_ADMIN'), validateRequest(reportParamsSchema), controller.getReportById);
router.post('/:id/resolve', restrictTo('ADMIN', 'SUPER_ADMIN'), validateRequest(resolveReportSchema), controller.resolveReport);
router.post('/:id/dismiss', restrictTo('ADMIN', 'SUPER_ADMIN'), validateRequest(reportParamsSchema), controller.dismissReport);

export default router;
export { router as reportRoutes };
