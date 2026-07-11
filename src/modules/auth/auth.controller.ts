import { Request, Response } from 'express';
import { AuthService } from './auth.service.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { sendResponse } from '../../utils/sendResponse.js';

export class AuthController {
  private service = new AuthService();

  register = catchAsync(async (req: Request, res: Response) => {
    const user = await this.service.register(req.body, req.ip);
    sendResponse(res, 201, 'Registration successful. Waiting for admin approval.', user);
  });

  login = catchAsync(async (req: Request, res: Response) => {
    const result = await this.service.login(req.body, req.ip);
    sendResponse(res, 200, 'Login successful.', result);
  });

  logout = catchAsync(async (req: Request, res: Response) => {
    const refreshToken = req.body.refreshToken;
    await this.service.logout(refreshToken);
    sendResponse(res, 200, 'Logged out successfully.');
  });

  refreshToken = catchAsync(async (req: Request, res: Response) => {
    const refreshToken = req.body.refreshToken;
    const result = await this.service.refreshToken(refreshToken);
    sendResponse(res, 200, 'Token refreshed successfully.', result);
  });

  forgotPassword = catchAsync(async (req: Request, res: Response) => {
    const resetToken = await this.service.forgotPassword(req.body.email, req.ip);
    // For local testing/hackathon, we send the reset token back in response data.
    sendResponse(res, 200, 'Password reset token generated successfully. In production, this is emailed.', { resetToken });
  });

  resetPassword = catchAsync(async (req: Request, res: Response) => {
    const { token, newPassword } = req.body;
    await this.service.resetPassword(token, newPassword, req.ip);
    sendResponse(res, 200, 'Password reset successful. You may now log in.');
  });

  changePassword = catchAsync(async (req: Request, res: Response) => {
    await this.service.changePassword(req.user!.id, req.body);
    sendResponse(res, 200, 'Password changed successfully.');
  });
}
