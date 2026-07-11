import { Schema, model } from 'mongoose';
import { IReport } from './report.interface.js';
import { ReportStatus, AdminActionType } from '../../constants/enums.js';

const reportSchema = new Schema<IReport>(
  {
    reporter: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Reporter reference is required'],
    },
    targetUser: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    targetProduct: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
    },
    reason: {
      type: String,
      required: [true, 'Report reason is required'],
      trim: true,
      maxlength: [200, 'Reason cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Report description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    status: {
      type: String,
      enum: Object.values(ReportStatus),
      default: ReportStatus.PENDING,
    },
    adminAction: {
      type: String,
      enum: Object.values(AdminActionType),
      default: AdminActionType.NONE,
    },
  },
  {
    timestamps: true,
  }
);

reportSchema.index({ status: 1 });
reportSchema.index({ targetUser: 1 });
reportSchema.index({ targetProduct: 1 });

export const Report = model<IReport>('Report', reportSchema);
export default Report;
