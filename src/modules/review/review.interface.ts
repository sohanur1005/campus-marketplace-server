import { Document, Types } from 'mongoose';

export interface IReview extends Document {
  reviewer: Types.ObjectId;
  reviewedUser: Types.ObjectId;
  product?: Types.ObjectId;
  role: 'BUYER' | 'SELLER';
  rating: number; // 1-5
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}
