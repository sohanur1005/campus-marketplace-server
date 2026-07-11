import { Schema, model } from 'mongoose';
import { IOffer } from './offer.interface.js';
import { OfferStatus } from '../../constants/enums.js';

const offerSchema = new Schema<IOffer>(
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
    offerPrice: {
      type: Number,
      required: [true, 'Offer price is required'],
      min: [0, 'Offer price cannot be negative'],
    },
    status: {
      type: String,
      enum: Object.values(OfferStatus),
      default: OfferStatus.PENDING,
    },
    counterOfferPrice: {
      type: Number,
      min: [0, 'Counter offer price cannot be negative'],
    },
    history: [
      {
        price: {
          type: Number,
          required: true,
        },
        sender: {
          type: Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

offerSchema.index({ product: 1, buyer: 1 });
offerSchema.index({ seller: 1, status: 1 });
offerSchema.index({ buyer: 1, status: 1 });

export const Offer = model<IOffer>('Offer', offerSchema);
export default Offer;
