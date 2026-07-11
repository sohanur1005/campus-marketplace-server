import { Document, Types } from 'mongoose';

export interface IRecentlyViewedItem {
  product: Types.ObjectId;
  viewedAt: Date;
}

export interface IRecentlyViewed extends Document {
  user: Types.ObjectId;
  products: IRecentlyViewedItem[];
  createdAt: Date;
  updatedAt: Date;
}
