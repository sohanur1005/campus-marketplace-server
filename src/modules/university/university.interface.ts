import { Document } from 'mongoose';

export interface IUniversity extends Document {
  name: string;
  campus: string;
  departments: string[]; // String array of department names for quick list
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: Date;
  updatedAt: Date;
}
