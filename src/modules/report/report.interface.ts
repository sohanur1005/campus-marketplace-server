import { Document, Types } from 'mongoose';
import { ReportStatus, AdminActionType } from '../../constants/enums.js';

export interface IReport extends Document {
  reporter: Types.ObjectId;
  targetUser?: Types.ObjectId;
  targetProduct?: Types.ObjectId;
  reason: string;
  description: string;
  status: keyof typeof ReportStatus;
  adminAction: keyof typeof AdminActionType;
  createdAt: Date;
  updatedAt: Date;
}
