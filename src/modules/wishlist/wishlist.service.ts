import { WishlistRepository } from './wishlist.repository.js';
import { IWishlist } from './wishlist.interface.js';
import { Product } from '../product/product.model.js';
import { AppError } from '../../utils/AppError.js';

export class WishlistService {
  private repository = new WishlistRepository();

  async getWishlist(userId: string): Promise<IWishlist> {
    return await this.repository.findOrCreateByUser(userId);
  }

  async addToWishlist(userId: string, productId: string): Promise<IWishlist> {
    const productExists = await Product.findById(productId);
    if (!productExists) {
      throw new AppError('Product not found.', 404);
    }
    return await this.repository.addProduct(userId, productId);
  }

  async removeFromWishlist(userId: string, productId: string): Promise<IWishlist> {
    return await this.repository.removeProduct(userId, productId);
  }
}
