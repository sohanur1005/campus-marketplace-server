import { Document, Types } from 'mongoose';
import { OrderStatus, PaymentStatus } from '../../constants/enums.js';

export interface IOrder extends Document {
  product: Types.ObjectId;
  buyer: Types.ObjectId;
  seller: Types.ObjectId;
  offer?: Types.ObjectId;
  totalAmount: number;
  paymentStatus: keyof typeof PaymentStatus;
  orderStatus: keyof typeof OrderStatus;
  pickupSchedule?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}
