import { Schema, model, Model } from 'mongoose';
import { IReview } from './review.interface.js';
import { User } from '../user/user.model.js';

interface ReviewModel extends Model<IReview> {
  calcAverageRatings(reviewedUserId: string): Promise<void>;
}

const reviewSchema = new Schema<IReview, ReviewModel>(
  {
    reviewer: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Reviewer reference is required'],
    },
    reviewedUser: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Reviewed user reference is required'],
    },
    product: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
    },
    role: {
      type: String,
      enum: ['BUYER', 'SELLER'],
      required: [true, 'Review role (BUYER or SELLER) is required'],
    },
    rating: {
      type: Number,
      required: [true, 'Rating (1-5) is required'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
    },
    comment: {
      type: String,
      required: [true, 'Comment is required'],
      trim: true,
      maxlength: [1000, 'Comment cannot exceed 1000 characters'],
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure a student can only review another student once per transaction/product
reviewSchema.index({ reviewer: 1, reviewedUser: 1, product: 1 }, { unique: true });
reviewSchema.index({ reviewedUser: 1 });

reviewSchema.statics.calcAverageRatings = async function (reviewedUserId: string): Promise<void> {
  const stats = await this.aggregate([
    {
      $match: { reviewedUser: reviewedUserId },
    },
    {
      $group: {
        _id: '$reviewedUser',
        nRating: { $sum: 1 },
        avgRating: { $avg: '$rating' },
      },
    },
  ]);

  if (stats.length > 0) {
    await User.findByIdAndUpdate(reviewedUserId, {
      $set: {
        'ratings.averageRating': Math.round(stats[0].avgRating * 10) / 10,
        'ratings.totalReviews': stats[0].nRating,
      },
    });
  } else {
    await User.findByIdAndUpdate(reviewedUserId, {
      $set: {
        'ratings.averageRating': 0,
        'ratings.totalReviews': 0,
      },
    });
  }
};

// Post-save hooks
reviewSchema.post('save', async function () {
  const Review = this.constructor as ReviewModel;
  await Review.calcAverageRatings(this.reviewedUser.toString());
});

// Post-remove hook (or findOneAndDelete hooks)
reviewSchema.post(/^findOneAnd/, async function (doc) {
  if (doc) {
    const Review = doc.constructor as ReviewModel;
    await Review.calcAverageRatings(doc.reviewedUser.toString());
  }
});

export const Review = model<IReview, ReviewModel>('Review', reviewSchema);
export default Review;
