import { Request, Response } from 'express';
import { RecentlyViewedService } from './recently-viewed.service.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { sendResponse } from '../../utils/sendResponse.js';

export class RecentlyViewedController {
  private service = new RecentlyViewedService();

  getRecentlyViewed = catchAsync(async (req: Request, res: Response) => {
    const record = await this.service.getRecentlyViewed(req.user!.id);
    // Return flat array of product documents
    const products = record.products.map((item) => item.product);
    sendResponse(res, 200, 'Recently viewed products fetched successfully', products);
  });

  clearHistory = catchAsync(async (req: Request, res: Response) => {
    await this.service.clearHistory(req.user!.id);
    sendResponse(res, 200, 'Recently viewed history cleared successfully');
  });
}
