import { Chat } from './chat.model.js';
import { IChat } from './chat.interface.js';
import { User } from '../user/user.model.js';
import { AppError } from '../../utils/AppError.js';

export class ChatService {
  async findOrCreateChat(userId: string, recipientId: string): Promise<IChat> {
    if (userId === recipientId) {
      throw new AppError('You cannot create a chat with yourself.', 400);
    }

    const recipient = await User.findById(recipientId);
    if (!recipient) {
      throw new AppError('Recipient student not found.', 404);
    }

    // Check if chat already exists between these two users
    let chat = await Chat.findOne({
      members: { $all: [userId, recipientId] },
    }).populate('members lastMessage');

    if (!chat) {
      chat = await Chat.create({
        members: [userId as any, recipientId as any],
      });
      chat = await chat.populate('members');
    }

    return chat;
  }

  async getConversations(userId: string): Promise<IChat[]> {
    return await Chat.find({
      members: userId,
    })
      .populate('members')
      .populate({
        path: 'lastMessage',
        populate: { path: 'sender', select: 'name email profilePicture' },
      })
      .sort({ updatedAt: -1 });
  }

  async getChatById(chatId: string, userId: string): Promise<IChat> {
    const chat = await Chat.findById(chatId).populate('members lastMessage');
    if (!chat) {
      throw new AppError('Chat conversation not found.', 404);
    }

    const isMember = chat.members.some((m) => m._id.toString() === userId);
    if (!isMember) {
      throw new AppError('You are not a participant in this conversation.', 403);
    }

    return chat;
  }
}
