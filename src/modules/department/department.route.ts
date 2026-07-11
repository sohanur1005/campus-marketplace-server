import { Router } from 'express';
import { DepartmentController } from './department.controller.js';
import { protect } from '../../middlewares/auth.middleware.js';
import { restrictTo } from '../../middlewares/role.middleware.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import {
  createDepartmentSchema,
  updateDepartmentSchema,
  getDepartmentByIdSchema,
} from './department.validation.js';

const router = Router();
const controller = new DepartmentController();

router.get('/', controller.getAllDepartments);

router.post('/', protect, restrictTo('ADMIN', 'SUPER_ADMIN'), validateRequest(createDepartmentSchema), controller.createDepartment);

router
  .route('/:id')
  .get(protect, validateRequest(getDepartmentByIdSchema), controller.getDepartmentById)
  .put(protect, restrictTo('ADMIN', 'SUPER_ADMIN'), validateRequest(updateDepartmentSchema), controller.updateDepartment)
  .delete(protect, restrictTo('SUPER_ADMIN'), validateRequest(getDepartmentByIdSchema), controller.deleteDepartment);

export default router;
export { router as departmentRoutes };
