import { Document, Types } from 'mongoose';
import { OfferStatus } from '../../constants/enums.js';

export interface IOfferHistoryItem {
  price: number;
  sender: Types.ObjectId;
  timestamp: Date;
}

export interface IOffer extends Document {
  product: Types.ObjectId;
  buyer: Types.ObjectId;
  seller: Types.ObjectId;
  offerPrice: number;
  status: keyof typeof OfferStatus;
  counterOfferPrice?: number;
  history: IOfferHistoryItem[];
  createdAt: Date;
  updatedAt: Date;
}
