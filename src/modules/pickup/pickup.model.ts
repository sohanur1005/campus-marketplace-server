import { Schema, model, Document, Types } from 'mongoose';
import { PickupScheduleStatus } from '../../constants/enums.js';

export interface IPickupSchedule extends Document {
  referenceId: Types.ObjectId; // References Order or Rental
  referenceType: 'Order' | 'Rental';
  location: string;
  campus: string;
  date: Date;
  time: string;
  status: keyof typeof PickupScheduleStatus;
  createdAt: Date;
  updatedAt: Date;
}

const pickupScheduleSchema = new Schema<IPickupSchedule>(
  {
    referenceId: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: 'referenceType',
    },
    referenceType: {
      type: String,
      required: true,
      enum: ['Order', 'Rental'],
    },
    location: {
      type: String,
      required: [true, 'Pickup location is required'],
      trim: true,
    },
    campus: {
      type: String,
      required: [true, 'Campus is required'],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
    time: {
      type: String,
      required: [true, 'Time is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(PickupScheduleStatus),
      default: PickupScheduleStatus.SCHEDULED,
    },
  },
  {
    timestamps: true,
  }
);

pickupScheduleSchema.index({ referenceId: 1 });
pickupScheduleSchema.index({ date: 1, status: 1 });

export const PickupSchedule = model<IPickupSchedule>('PickupSchedule', pickupScheduleSchema);
export default PickupSchedule;
