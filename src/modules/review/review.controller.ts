import { Request, Response } from 'express';
import { ReviewService } from './review.service.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { sendResponse } from '../../utils/sendResponse.js';
import { getPaginationOptions } from '../../utils/pagination.js';

export class ReviewController {
  private service = new ReviewService();

  createReview = catchAsync(async (req: Request, res: Response) => {
    const review = await this.service.createReview(req.user!.id, req.body);
    sendResponse(res, 201, 'Review submitted successfully', review);
  });

  updateReview = catchAsync(async (req: Request, res: Response) => {
    const review = await this.service.updateReview(req.params.id, req.user!.id, req.body);
    sendResponse(res, 200, 'Review updated successfully', review);
  });

  deleteReview = catchAsync(async (req: Request, res: Response) => {
    await this.service.deleteReview(req.params.id, req.user!.id, req.user!.role);
    sendResponse(res, 200, 'Review deleted successfully');
  });

  getReviewById = catchAsync(async (req: Request, res: Response) => {
    const review = await this.service.getReviewById(req.params.id);
    sendResponse(res, 200, 'Review fetched successfully', review);
  });

  getAllReviews = catchAsync(async (req: Request, res: Response) => {
    const { page, limit } = getPaginationOptions(req.query);
    const { reviews, pagination } = await this.service.getAllReviews(req.query, page, limit);
    sendResponse(res, 200, 'Reviews fetched successfully', reviews, pagination);
  });
}
