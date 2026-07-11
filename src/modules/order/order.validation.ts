import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createOrderSchema = z.object({
  body: z.object({
    productId: z.string({ required_error: 'Product ID is required' }).regex(objectIdRegex, 'Invalid Product ID format'),
    offerId: z.string().regex(objectIdRegex, 'Invalid Offer ID format').optional(),
  }),
});

export const orderParamsSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid Order ID format'),
  }),
});
