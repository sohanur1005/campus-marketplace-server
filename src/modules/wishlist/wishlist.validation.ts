import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const addToWishlistSchema = z.object({
  body: z.object({
    productId: z.string({ required_error: 'Product ID is required' }).regex(objectIdRegex, 'Invalid Product ID format'),
  }),
});

export const removeFromWishlistSchema = z.object({
  params: z.object({
    productId: z.string().regex(objectIdRegex, 'Invalid Product ID format'),
  }),
});
