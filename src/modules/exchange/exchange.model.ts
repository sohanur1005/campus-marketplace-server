import { Schema, model } from 'mongoose';
import { IExchange } from './exchange.interface.js';
import { ExchangeStatus } from '../../constants/enums.js';

const exchangeSchema = new Schema<IExchange>(
  {
    requestingProduct: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Requesting product reference is required'],
    },
    targetProduct: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Target product reference is required'],
    },
    requester: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Requester reference is required'],
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner reference is required'],
    },
    status: {
      type: String,
      enum: Object.values(ExchangeStatus),
      default: ExchangeStatus.REQUESTED,
    },
    proposedItems: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

exchangeSchema.index({ requester: 1, status: 1 });
exchangeSchema.index({ owner: 1, status: 1 });
exchangeSchema.index({ targetProduct: 1 });

export const Exchange = model<IExchange>('Exchange', exchangeSchema);
export default Exchange;
