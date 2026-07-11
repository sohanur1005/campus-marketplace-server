import { Review } from './review.model.js';
import { IReview } from './review.interface.js';
import { User } from '../user/user.model.js';
import { Notification } from '../notification/notification.model.js';
import { ActivityLog } from '../activity/activity.model.js';
import { AppError } from '../../utils/AppError.js';
import { getPaginationMetadata } from '../../utils/pagination.js';

export class ReviewService {
  async createReview(reviewerId: string, data: Partial<IReview>): Promise<IReview> {
    const { reviewedUser, product, role, rating, comment } = data;

    if (reviewerId === reviewedUser?.toString()) {
      throw new AppError('You cannot leave a review for yourself.', 400);
    }

    const userExists = await User.findById(reviewedUser);
    if (!userExists) throw new AppError('Reviewed user not found.', 404);

    // Verify duplicate review
    const existing = await Review.findOne({
      reviewer: reviewerId,
      reviewedUser,
      product: product || null,
    });

    if (existing) {
      throw new AppError('You have already submitted a review for this transaction.', 400);
    }

    const review = await Review.create({
      reviewer: reviewerId as any,
      reviewedUser: reviewedUser as any,
      product: product ? (product as any) : undefined,
      role,
      rating,
      comment,
    });

    // Notify reviewed user
    await Notification.create({
      recipient: reviewedUser as any,
      sender: reviewerId as any,
      type: 'ADMIN',
      title: 'New Review Received',
      message: `A student left a ${rating}-star review on your profile.`,
      targetId: review._id.toString(),
    });

    await ActivityLog.create({
      user: reviewerId as any,
      action: 'REVIEW_CREATE',
      details: `Left a ${rating}-star review for: ${userExists.name}`,
    });

    return await review.populate('reviewer reviewedUser');
  }

  async updateReview(id: string, reviewerId: string, data: Partial<IReview>): Promise<IReview> {
    const review = await Review.findById(id);
    if (!review) throw new AppError('Review not found.', 404);

    if (review.reviewer.toString() !== reviewerId) {
      throw new AppError('You are not authorized to update this review.', 403);
    }

    if (data.rating) review.rating = data.rating;
    if (data.comment) review.comment = data.comment;
    await review.save();

    return await review.populate('reviewer reviewedUser');
  }

  async deleteReview(id: string, userId: string, userRole: string): Promise<void> {
    const review = await Review.findById(id);
    if (!review) throw new AppError('Review not found.', 404);

    const isReviewer = review.reviewer.toString() === userId;
    const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(userRole);

    if (!isReviewer && !isAdmin) {
      throw new AppError('You are not authorized to delete this review.', 403);
    }

    await review.deleteOne();
    // Manually trigger the static ratings calculation to update User record
    await Review.calcAverageRatings(review.reviewedUser.toString());
  }

  async getReviewById(id: string): Promise<IReview> {
    const review = await Review.findById(id).populate('reviewer reviewedUser');
    if (!review) throw new AppError('Review not found.', 404);
    return review;
  }

  async getAllReviews(
    query: Record<string, any>,
    page = 1,
    limit = 10
  ): Promise<{ reviews: IReview[]; pagination: any }> {
    const filter: Record<string, any> = {};

    if (query.reviewedUser) {
      filter.reviewedUser = query.reviewedUser;
    }
    if (query.reviewer) {
      filter.reviewer = query.reviewer;
    }
    if (query.role) {
      filter.role = query.role;
    }

    const skip = (page - 1) * limit;
    const reviews = await Review.find(filter)
      .populate('reviewer reviewedUser')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalItems = await Review.countDocuments(filter);
    const pagination = getPaginationMetadata(totalItems, page, limit);

    return { reviews, pagination };
  }
}
