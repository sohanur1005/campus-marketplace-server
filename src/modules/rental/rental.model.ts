import { Schema, model } from 'mongoose';
import { IRental } from './rental.interface.js';
import { RentalStatus } from '../../constants/enums.js';

const rentalSchema = new Schema<IRental>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product reference is required'],
    },
    renter: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Renter reference is required'],
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner reference is required'],
    },
    rentalDuration: {
      type: Number,
      required: [true, 'Rental duration is required'],
      min: [1, 'Rental duration must be at least 1 day'],
    },
    rentalDeposit: {
      type: Number,
      required: [true, 'Rental deposit is required'],
      min: [0, 'Deposit cannot be negative'],
    },
    rentalPriceTotal: {
      type: Number,
      required: [true, 'Total rental price is required'],
      min: [0, 'Price cannot be negative'],
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    status: {
      type: String,
      enum: Object.values(RentalStatus),
      default: RentalStatus.REQUESTED,
    },
  },
  {
    timestamps: true,
  }
);

rentalSchema.index({ renter: 1, status: 1 });
rentalSchema.index({ owner: 1, status: 1 });
rentalSchema.index({ product: 1 });

export const Rental = model<IRental>('Rental', rentalSchema);
export default Rental;
