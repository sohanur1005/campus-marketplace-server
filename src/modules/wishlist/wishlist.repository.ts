import { Wishlist } from './wishlist.model.js';
import { IWishlist } from './wishlist.interface.js';
import { Types } from 'mongoose';

export class WishlistRepository {
  async findOrCreateByUser(userId: string): Promise<IWishlist> {
    let wishlist = await Wishlist.findOne({ user: userId }).populate({
      path: 'products',
      populate: { path: 'category university seller' },
    });

    if (!wishlist) {
      wishlist = await Wishlist.create({ user: userId, products: [] });
    }
    return wishlist;
  }

  async addProduct(userId: string, productId: string): Promise<IWishlist> {
    const wishlist = await this.findOrCreateByUser(userId);
    const prodIdObj = new Types.ObjectId(productId);

    if (!wishlist.products.some((id: any) => id._id.toString() === productId)) {
      wishlist.products.push(prodIdObj as any);
      await wishlist.save();
    }
    return await this.findOrCreateByUser(userId);
  }

  async removeProduct(userId: string, productId: string): Promise<IWishlist> {
    const wishlist = await this.findOrCreateByUser(userId);
    wishlist.products = wishlist.products.filter((id: any) => id._id.toString() !== productId);
    await wishlist.save();
    return await this.findOrCreateByUser(userId);
  }
}
