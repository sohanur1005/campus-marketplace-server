import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { jwtConfig } from '../config/jwt.js';
import { User } from '../modules/user/user.model.js';
import { AppError } from '../utils/AppError.js';
import { catchAsync } from '../utils/catchAsync.js';
import { MESSAGES } from '../constants/messages.js';

interface JwtPayload {
  id: string;
  email: string;
  role: 'STUDENT' | 'SELLER' | 'BUYER' | 'ADMIN' | 'SUPER_ADMIN';
  isVerified: boolean;
}

export const protect = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  let token: string | undefined;

  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next(new AppError(MESSAGES.AUTH.UNAUTHORIZED, 401));
  }

  try {
    const decoded = jwt.verify(token, jwtConfig.accessSecret) as JwtPayload;

    const user = await User.findById(decoded.id);
    if (!user) {
      return next(new AppError('The user belonging to this token no longer exists.', 401));
    }

    if (!user.isActive) {
      return next(new AppError('Your account has been deactivated.', 403));
    }

    if (user.studentVerificationStatus === 'SUSPENDED') {
      return next(new AppError(MESSAGES.AUTH.STUDENT_NOT_VERIFIED, 403));
    }

    // Attach basic user details to Request object
    req.user = {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      universityId: user.university?.toString(),
      isVerified: user.studentVerificationStatus === 'APPROVED',
    };

    next();
  } catch (error) {
    return next(new AppError(MESSAGES.AUTH.INVALID_TOKEN, 401));
  }
});
