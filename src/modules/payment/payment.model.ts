import { Schema, model, Document, Types } from 'mongoose';
import { PaymentStatus } from '../../constants/enums.js';

export interface IPayment extends Document {
  referenceId: Types.ObjectId; // References Order or Rental
  referenceType: 'Order' | 'Rental';
  payer: Types.ObjectId;
  receiver: Types.ObjectId;
  amount: number;
  invoiceNumber: string;
  paymentMethod: string;
  status: keyof typeof PaymentStatus;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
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
    payer: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    receiver: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
    },
    paymentMethod: {
      type: String,
      default: 'MOCK_CARD',
    },
    status: {
      type: String,
      enum: Object.values(PaymentStatus),
      default: PaymentStatus.PENDING,
    },
  },
  {
    timestamps: true,
  }
);

paymentSchema.index({ payer: 1 });
paymentSchema.index({ receiver: 1 });

export const Payment = model<IPayment>('Payment', paymentSchema);
export default Payment;
