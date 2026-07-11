import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createReviewSchema = z.object({
  body: z.object({
    reviewedUser: z.string({ required_error: 'Reviewed User ID is required' }).regex(objectIdRegex, 'Invalid User ID format'),
    product: z.string().regex(objectIdRegex, 'Invalid Product ID format').optional(),
    role: z.enum(['BUYER', 'SELLER'], { required_error: 'Transaction role (BUYER/SELLER) is required' }),
    rating: z.number({ required_error: 'Rating is required' }).min(1, 'Rating must be at least 1').max(5, 'Rating cannot exceed 5'),
    comment: z.string({ required_error: 'Comment is required' }).min(1, 'Comment cannot be empty'),
  }),
});

export const updateReviewSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid Review ID format'),
  }),
  body: z.object({
    rating: z.number().min(1).max(5).optional(),
    comment: z.string().min(1).optional(),
  }),
});

export const reviewParamsSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid Review ID format'),
  }),
});
