import { Document, Types } from 'mongoose';
import { UserRole } from '../../constants/roles.js';

export interface ISocialLinks {
  facebook?: string;
  twitter?: string;
  linkedin?: string;
  github?: string;
}

export interface IRatingSummary {
  averageRating: number;
  totalReviews: number;
}

export interface ITransactionSummary {
  totalSales: number;
  totalPurchases: number;
  totalRentals: number;
  totalExchanges: number;
}

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  studentVerificationStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  university: Types.ObjectId;
  department: Types.ObjectId;
  studentId: string;
  bio?: string;
  phone?: string;
  socialLinks: ISocialLinks;
  profilePicture?: string;
  ratings: IRatingSummary;
  transactionSummary: ITransactionSummary;
  refreshTokens: string[];
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  verificationToken?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
