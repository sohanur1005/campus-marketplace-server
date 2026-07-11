import { Document, Types } from 'mongoose';
import { RentalStatus } from '../../constants/enums.js';

export interface IRental extends Document {
  product: Types.ObjectId;
  renter: Types.ObjectId;
  owner: Types.ObjectId;
  rentalDuration: number; // in days
  rentalDeposit: number;
  rentalPriceTotal: number;
  startDate: Date;
  endDate: Date;
  status: keyof typeof RentalStatus;
  createdAt: Date;
  updatedAt: Date;
}
