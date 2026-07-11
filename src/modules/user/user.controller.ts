import { Request, Response } from 'express';
import { UserService } from './user.service.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { sendResponse } from '../../utils/sendResponse.js';
import { getPaginationOptions } from '../../utils/pagination.js';

export class UserController {
  private service = new UserService();

  getMe = catchAsync(async (req: Request, res: Response) => {
    const user = await this.service.getUserById(req.user!.id);
    sendResponse(res, 200, 'User profile fetched successfully', user);
  });

  getUserById = catchAsync(async (req: Request, res: Response) => {
    const user = await this.service.getUserById(req.params.id);
    sendResponse(res, 200, 'User details fetched successfully', user);
  });

  getAllUsers = catchAsync(async (req: Request, res: Response) => {
    const { page, limit } = getPaginationOptions(req.query);
    const { users, pagination } = await this.service.getAllUsers(req.query, page, limit);
    sendResponse(res, 200, 'Users fetched successfully', users, pagination);
  });

  updateMe = catchAsync(async (req: Request, res: Response) => {
    const user = await this.service.updateProfile(req.user!.id, req.body);
    sendResponse(res, 200, 'Profile updated successfully', user);
  });

  updateUser = catchAsync(async (req: Request, res: Response) => {
    const user = await this.service.updateProfile(req.params.id, req.body);
    sendResponse(res, 200, 'User updated successfully', user);
  });

  verifyStudent = catchAsync(async (req: Request, res: Response) => {
    const { status } = req.body;
    const user = await this.service.updateVerificationStatus(req.params.id, status, req.user!.id, req.ip);
    sendResponse(res, 200, `Student verification status updated to ${status}`, user);
  });

  banUser = catchAsync(async (req: Request, res: Response) => {
    const user = await this.service.banUser(req.params.id, req.user!.id, req.ip);
    sendResponse(res, 200, 'User account has been banned successfully', user);
  });

  deleteUser = catchAsync(async (req: Request, res: Response) => {
    await this.service.deleteUser(req.params.id);
    sendResponse(res, 200, 'User deleted successfully');
  });
}
