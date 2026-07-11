import { Request, Response } from 'express';
import { ChatService } from './chat.service.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { sendResponse } from '../../utils/sendResponse.js';

export class ChatController {
  private service = new ChatService();

  createChat = catchAsync(async (req: Request, res: Response) => {
    const { recipientId } = req.body;
    const chat = await this.service.findOrCreateChat(req.user!.id, recipientId);
    sendResponse(res, 201, 'Chat conversation initialized successfully', chat);
  });

  getConversations = catchAsync(async (req: Request, res: Response) => {
    const chats = await this.service.getConversations(req.user!.id);
    sendResponse(res, 200, 'Conversations list fetched successfully', chats);
  });

  getChatById = catchAsync(async (req: Request, res: Response) => {
    const chat = await this.service.getChatById(req.params.id, req.user!.id);
    sendResponse(res, 200, 'Conversation fetched successfully', chat);
  });
}
