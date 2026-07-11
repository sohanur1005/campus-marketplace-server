import { Router } from 'express';
import { UserController } from './user.controller.js';
import { protect } from '../../middlewares/auth.middleware.js';
import { restrictTo } from '../../middlewares/role.middleware.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import {
  updateProfileSchema,
  verifyStudentSchema,
  userParamsSchema,
} from './user.validation.js';

const router = Router();
const controller = new UserController();

router.use(protect);

// Current logged in user routes
router.get('/me', controller.getMe);
router.put('/me', validateRequest(updateProfileSchema), controller.updateMe);

// General profiles routing
router.get('/:id', validateRequest(userParamsSchema), controller.getUserById);

// Admin-only routing
router.get('/', restrictTo('ADMIN', 'SUPER_ADMIN'), controller.getAllUsers);
router.put('/:id', restrictTo('ADMIN', 'SUPER_ADMIN'), validateRequest(updateProfileSchema), controller.updateUser);
router.delete('/:id', restrictTo('SUPER_ADMIN'), validateRequest(userParamsSchema), controller.deleteUser);

// Verification and blocking routes
router.post('/:id/verify', restrictTo('ADMIN', 'SUPER_ADMIN'), validateRequest(verifyStudentSchema), controller.verifyStudent);
router.post('/:id/ban', restrictTo('ADMIN', 'SUPER_ADMIN'), validateRequest(userParamsSchema), controller.banUser);

export default router;
export { router as userRoutes };
