import { Router } from 'express';
import { MessageController } from './message.controller.js';
import { protect } from '../../middlewares/auth.middleware.js';
import { verifiedStudentOnly } from '../../middlewares/role.middleware.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import { upload } from '../../middlewares/upload.middleware.js';
import {
  sendMessageSchema,
  getMessagesSchema,
  messageParamsSchema,
} from './message.validation.js';

const router = Router();
const controller = new MessageController();

router.use(protect);

router
  .route('/')
  .post(
    verifiedStudentOnly,
    upload.single('image'),
    validateRequest(sendMessageSchema),
    controller.sendMessage
  );

router.get('/chat/:chatId', validateRequest(getMessagesSchema), controller.getMessages);
router.delete('/:id', validateRequest(messageParamsSchema), controller.deleteMessage);

export default router;
export { router as messageRoutes };
