import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError.js';
import { UserRole } from '../constants/roles.js';
import { MESSAGES } from '../constants/messages.js';

export const restrictTo = (...roles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError(MESSAGES.AUTH.UNAUTHORIZED, 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(new AppError(MESSAGES.AUTH.FORBIDDEN, 403));
    }

    next();
  };
};

export const verifiedStudentOnly = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new AppError(MESSAGES.AUTH.UNAUTHORIZED, 401));
  }

  // Admins are exempt from verification requirements
  if (['ADMIN', 'SUPER_ADMIN'].includes(req.user.role)) {
    return next();
  }

  if (!req.user.isVerified) {
    return next(new AppError(MESSAGES.AUTH.STUDENT_NOT_VERIFIED, 403));
  }

  next();
};
