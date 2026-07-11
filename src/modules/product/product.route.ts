import { Router } from 'express';
import { ProductController } from './product.controller.js';
import { protect } from '../../middlewares/auth.middleware.js';
import { restrictTo, verifiedStudentOnly } from '../../middlewares/role.middleware.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import { upload } from '../../middlewares/upload.middleware.js';
import {
  createProductSchema,
  updateProductSchema,
  productParamsSchema,
} from './product.validation.js';

const router = Router();
const controller = new ProductController();

router.use(protect);

router
  .route('/')
  .post(
    verifiedStudentOnly,
    upload.array('images', 5),
    validateRequest(createProductSchema),
    controller.createProduct
  )
  .get(controller.getAllProducts);

router
  .route('/:id')
  .get(validateRequest(productParamsSchema), controller.getProductById)
  .put(
    verifiedStudentOnly,
    upload.array('images', 5),
    validateRequest(updateProductSchema),
    controller.updateProduct
  )
  .delete(controller.deleteProduct);

export default router;
export { router as productRoutes };
