import { Request, Response } from 'express';
import { MessageService } from './message.service.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { sendResponse } from '../../utils/sendResponse.js';

export class MessageController {
  private service = new MessageService();

  sendMessage = catchAsync(async (req: Request, res: Response) => {
    const { chatId, content } = req.body;
    let imageUrl: string | undefined;

    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    const message = await this.service.sendMessage(chatId, req.user!.id, content, imageUrl);
    sendResponse(res, 201, 'Message sent successfully', message);
  });

  getMessages = catchAsync(async (req: Request, res: Response) => {
    const messages = await this.service.getMessages(req.params.chatId, req.user!.id);
    sendResponse(res, 200, 'Messages fetched successfully', messages);
  });

  deleteMessage = catchAsync(async (req: Request, res: Response) => {
    await this.service.deleteMessage(req.params.id, req.user!.id);
    sendResponse(res, 200, 'Message deleted successfully');
  });
}
