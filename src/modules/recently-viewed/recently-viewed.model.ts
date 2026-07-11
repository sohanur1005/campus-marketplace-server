import { Schema, model } from 'mongoose';
import { IRecentlyViewed } from './recently-viewed.interface.js';

const recentlyViewedSchema = new Schema<IRecentlyViewed>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    products: [
      {
        product: {
          type: Schema.Types.ObjectId,
          ref: 'Product',
          required: true,
        },
        viewedAt: {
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

export const RecentlyViewed = model<IRecentlyViewed>('RecentlyViewed', recentlyViewedSchema);
export default RecentlyViewed;
