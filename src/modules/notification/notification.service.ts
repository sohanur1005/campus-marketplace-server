import { Notification } from './notification.model.js';
import { INotification } from './notification.model.js';
import { AppError } from '../../utils/AppError.js';
import { getPaginationMetadata } from '../../utils/pagination.js';

export class NotificationService {
  async getNotifications(
    userId: string,
    query: Record<string, any>,
    page = 1,
    limit = 10
  ): Promise<{ notifications: INotification[]; pagination: any }> {
    const filter: Record<string, any> = { recipient: userId };

    if (query.isRead !== undefined) {
      filter.isRead = query.isRead === 'true';
    }

    const skip = (page - 1) * limit;
    const notifications = await Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalItems = await Notification.countDocuments(filter);
    const pagination = getPaginationMetadata(totalItems, page, limit);

    return { notifications, pagination };
  }

  async markAsRead(id: string, userId: string): Promise<INotification> {
    const notification = await Notification.findById(id);
    if (!notification) throw new AppError('Notification not found.', 404);

    if (notification.recipient.toString() !== userId) {
      throw new AppError('You are not authorized to mark this notification as read.', 403);
    }

    notification.isRead = true;
    await notification.save();

    return notification;
  }

  async markAllAsRead(userId: string): Promise<void> {
    await Notification.updateMany({ recipient: userId, isRead: false }, { $set: { isRead: true } });
  }

  async deleteNotification(id: string, userId: string): Promise<void> {
    const notification = await Notification.findById(id);
    if (!notification) throw new AppError('Notification not found.', 404);

    if (notification.recipient.toString() !== userId) {
      throw new AppError('You are not authorized to delete this notification.', 403);
    }

    await notification.deleteOne();
  }
}
