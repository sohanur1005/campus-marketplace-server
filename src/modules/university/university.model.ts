import { Schema, model } from 'mongoose';
import { IUniversity } from './university.interface.js';

const universitySchema = new Schema<IUniversity>(
  {
    name: {
      type: String,
      required: [true, 'University name is required'],
      trim: true,
      unique: true,
    },
    campus: {
      type: String,
      required: [true, 'Campus location is required'],
      trim: true,
    },
    departments: {
      type: [String],
      default: [],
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

universitySchema.index({ name: 1, status: 1 });

export const University = model<IUniversity>('University', universitySchema);
export default University;
