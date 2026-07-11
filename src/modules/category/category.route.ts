import { Router } from 'express';
import { CategoryController } from './category.controller.js';
import { protect } from '../../middlewares/auth.middleware.js';
import { restrictTo } from '../../middlewares/role.middleware.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import {
  createCategorySchema,
  updateCategorySchema,
  getCategoryByIdSchema,
} from './category.validation.js';

const router = Router();
const controller = new CategoryController();

router.use(protect);

router
  .route('/')
  .post(restrictTo('ADMIN', 'SUPER_ADMIN'), validateRequest(createCategorySchema), controller.createCategory)
  .get(controller.getAllCategories);

router
  .route('/:id')
  .get(validateRequest(getCategoryByIdSchema), controller.getCategoryById)
  .put(restrictTo('ADMIN', 'SUPER_ADMIN'), validateRequest(updateCategorySchema), controller.updateCategory)
  .delete(restrictTo('SUPER_ADMIN'), validateRequest(getCategoryByIdSchema), controller.deleteCategory);

export default router;
export { router as categoryRoutes };
