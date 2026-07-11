import { Schema, model } from 'mongoose';
import { IOrder } from './order.interface.js';
import { OrderStatus, PaymentStatus } from '../../constants/enums.js';

const orderSchema = new Schema<IOrder>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product reference is required'],
    },
    buyer: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Buyer reference is required'],
    },
    seller: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Seller reference is required'],
    },
    offer: {
      type: Schema.Types.ObjectId,
      ref: 'Offer',
    },
    totalAmount: {
      type: Number,
      required: [true, 'Total amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    paymentStatus: {
      type: String,
      enum: Object.values(PaymentStatus),
      default: PaymentStatus.PENDING,
    },
    orderStatus: {
      type: String,
      enum: Object.values(OrderStatus),
      default: OrderStatus.PENDING,
    },
    pickupSchedule: {
      type: Schema.Types.ObjectId,
      ref: 'PickupSchedule',
    },
  },
  {
    timestamps: true,
  }
);

orderSchema.index({ buyer: 1, orderStatus: 1 });
orderSchema.index({ seller: 1, orderStatus: 1 });
orderSchema.index({ product: 1 });

export const Order = model<IOrder>('Order', orderSchema);
export default Order;
