import { RecentlyViewed } from './recently-viewed.model.js';
import { IRecentlyViewed } from './recently-viewed.interface.js';
import { Product } from '../product/product.model.js';
import { AppError } from '../../utils/AppError.js';

export class RecentlyViewedService {
  async saveRecentlyViewed(userId: string, productId: string): Promise<IRecentlyViewed> {
    const product = await Product.findById(productId);
    if (!product) throw new AppError('Product not found.', 404);

    let record = await RecentlyViewed.findOne({ user: userId });
    if (!record) {
      record = await RecentlyViewed.create({ user: userId, products: [] });
    }

    // Filter out existing view of this product to refresh its rank to top
    record.products = record.products.filter((p) => p.product.toString() !== productId);

    // Insert at front
    record.products.unshift({
      product: productId as any,
      viewedAt: new Date(),
    });

    // Cap history length at 20
    if (record.products.length > 20) {
      record.products = record.products.slice(0, 20);
    }

    await record.save();
    return record;
  }

  async getRecentlyViewed(userId: string): Promise<IRecentlyViewed> {
    let record = await RecentlyViewed.findOne({ user: userId }).populate({
      path: 'products.product',
      populate: { path: 'category university seller' },
    });

    if (!record) {
      record = await RecentlyViewed.create({ user: userId, products: [] });
    }
    return record;
  }

  async clearHistory(userId: string): Promise<void> {
    const record = await RecentlyViewed.findOne({ user: userId });
    if (record) {
      record.products = [];
      await record.save();
    }
  }
}
