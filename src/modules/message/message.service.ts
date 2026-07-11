import { Message } from './message.model.js';
import { IMessage } from './message.interface.js';
import { Chat } from '../chat/chat.model.js';
import { Notification } from '../notification/notification.model.js';
import { AppError } from '../../utils/AppError.js';

export class MessageService {
  async sendMessage(
    chatId: string,
    senderId: string,
    content: string,
    imageUrl?: string
  ): Promise<IMessage> {
    const chat = await Chat.findById(chatId);
    if (!chat) throw new AppError('Conversation not found.', 404);

    const isMember = chat.members.some((m) => m.toString() === senderId);
    if (!isMember) {
      throw new AppError('You are not authorized to send messages to this conversation.', 403);
    }

    if (!content && !imageUrl) {
      throw new AppError('Message must contain text content or an image attachment.', 400);
    }

    const message = await Message.create({
      chat: chatId as any,
      sender: senderId as any,
      content,
      imageUrl,
      readBy: [senderId as any],
    });

    // Update conversation last message timestamp
    chat.lastMessage = message._id as any;
    await chat.save();

    // Notify other member
    const recipientId = chat.members.find((m) => m.toString() !== senderId);
    if (recipientId) {
      await Notification.create({
        recipient: recipientId,
        sender: senderId as any,
        type: 'CHAT',
        title: 'New Message',
        message: content ? (content.length > 50 ? `${content.substring(0, 50)}...` : content) : 'Sent an image attachment.',
        targetId: chatId,
      });
    }

    return await message.populate('sender');
  }

  async getMessages(chatId: string, userId: string): Promise<IMessage[]> {
    const chat = await Chat.findById(chatId);
    if (!chat) throw new AppError('Conversation not found.', 404);

    const isMember = chat.members.some((m) => m.toString() === userId);
    if (!isMember) {
      throw new AppError('You are not authorized to open this chat.', 403);
    }

    const messages = await Message.find({ chat: chatId }).populate('sender').sort({ createdAt: 1 });

    // Mark messages as read by adding userId to readBy array if not already present
    await Message.updateMany(
      { chat: chatId, readBy: { $ne: userId as any } },
      { $addToSet: { readBy: userId as any } }
    );

    return messages;
  }

  async deleteMessage(messageId: string, userId: string): Promise<void> {
    const message = await Message.findById(messageId);
    if (!message) throw new AppError('Message not found.', 404);

    if (message.sender.toString() !== userId) {
      throw new AppError('You can only delete your own messages.', 403);
    }

    const chatId = message.chat;
    await Message.findByIdAndDelete(messageId);

    // If deleted message was the lastMessage in conversation, update it to the previous one
    const chat = await Chat.findById(chatId);
    if (chat && chat.lastMessage?.toString() === messageId) {
      const prevMessage = await Message.findOne({ chat: chatId }).sort({ createdAt: -1 });
      chat.lastMessage = prevMessage ? (prevMessage._id as any) : undefined;
      await chat.save();
    }
  }
}
