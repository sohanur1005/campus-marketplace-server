import { Router } from 'express';
import { UniversityController } from './university.controller.js';
import { protect } from '../../middlewares/auth.middleware.js';
import { restrictTo } from '../../middlewares/role.middleware.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import {
  createUniversitySchema,
  updateUniversitySchema,
  getUniversityByIdSchema,
} from './university.validation.js';

const router = Router();
const controller = new UniversityController();

router.get('/', controller.getAllUniversities);

router.post('/', protect, restrictTo('ADMIN', 'SUPER_ADMIN'), validateRequest(createUniversitySchema), controller.createUniversity);

router
  .route('/:id')
  .get(protect, validateRequest(getUniversityByIdSchema), controller.getUniversityById)
  .put(protect, restrictTo('ADMIN', 'SUPER_ADMIN'), validateRequest(updateUniversitySchema), controller.updateUniversity)
  .delete(protect, restrictTo('SUPER_ADMIN'), validateRequest(getUniversityByIdSchema), controller.deleteUniversity);

export default router;
export { router as universityRoutes };
