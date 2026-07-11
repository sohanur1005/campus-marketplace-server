import { Document, Types } from 'mongoose';

export interface IDepartment extends Document {
  name: string;
  shortCode: string;
  university: Types.ObjectId;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: Date;
  updatedAt: Date;
}
