import { Router } from 'express';
import { ChatController } from './chat.controller.js';
import { protect } from '../../middlewares/auth.middleware.js';
import { verifiedStudentOnly } from '../../middlewares/role.middleware.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import { createChatSchema, chatParamsSchema } from './chat.validation.js';

const router = Router();
const controller = new ChatController();

router.use(protect);

router
  .route('/')
  .post(verifiedStudentOnly, validateRequest(createChatSchema), controller.createChat)
  .get(controller.getConversations);

router.route('/:id').get(validateRequest(chatParamsSchema), controller.getChatById);

export default router;
export { router as chatRoutes };
