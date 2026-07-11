import { Schema, model } from 'mongoose';
import { IDepartment } from './department.interface.js';

const departmentSchema = new Schema<IDepartment>(
  {
    name: {
      type: String,
      required: [true, 'Department name is required'],
      trim: true,
    },
    shortCode: {
      type: String,
      required: [true, 'Department short code is required'],
      trim: true,
      uppercase: true,
    },
    university: {
      type: Schema.Types.ObjectId,
      ref: 'University',
      required: [true, 'University reference is required'],
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'INACTIVE'],
      default: 'ACTIVE',
    },
  },
  {
    timestamps: true,
  }
);

// Ensure name is unique per university
departmentSchema.index({ university: 1, name: 1 }, { unique: true });
departmentSchema.index({ university: 1, shortCode: 1 }, { unique: true });

export const Department = model<IDepartment>('Department', departmentSchema);
export default Department;
