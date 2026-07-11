import { Request, Response } from 'express';
import { WishlistService } from './wishlist.service.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { sendResponse } from '../../utils/sendResponse.js';

export class WishlistController {
  private service = new WishlistService();

  getWishlist = catchAsync(async (req: Request, res: Response) => {
    const wishlist = await this.service.getWishlist(req.user!.id);
    sendResponse(res, 200, 'Wishlist fetched successfully', wishlist);
  });

  addToWishlist = catchAsync(async (req: Request, res: Response) => {
    const { productId } = req.body;
    const wishlist = await this.service.addToWishlist(req.user!.id, productId);
    sendResponse(res, 200, 'Product added to wishlist successfully', wishlist);
  });

  removeFromWishlist = catchAsync(async (req: Request, res: Response) => {
    const productId = req.params.productId;
    const wishlist = await this.service.removeFromWishlist(req.user!.id, productId);
    sendResponse(res, 200, 'Product removed from wishlist successfully', wishlist);
  });
}
