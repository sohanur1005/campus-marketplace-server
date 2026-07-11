import { Request, Response } from 'express';
import { NotificationService } from './notification.service.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { sendResponse } from '../../utils/sendResponse.js';
import { getPaginationOptions } from '../../utils/pagination.js';

export class NotificationController {
  private service = new NotificationService();

  getMyNotifications = catchAsync(async (req: Request, res: Response) => {
    const { page, limit } = getPaginationOptions(req.query);
    const { notifications, pagination } = await this.service.getNotifications(req.user!.id, req.query, page, limit);
    sendResponse(res, 200, 'Notifications fetched successfully', notifications, pagination);
  });

  markRead = catchAsync(async (req: Request, res: Response) => {
    const notification = await this.service.markAsRead(req.params.id, req.user!.id);
    sendResponse(res, 200, 'Notification marked as read successfully', notification);
  });

  markAllRead = catchAsync(async (req: Request, res: Response) => {
    await this.service.markAllAsRead(req.user!.id);
    sendResponse(res, 200, 'All notifications marked as read successfully');
  });

  deleteNotification = catchAsync(async (req: Request, res: Response) => {
    await this.service.deleteNotification(req.params.id, req.user!.id);
    sendResponse(res, 200, 'Notification deleted successfully');
  });
}
