import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createOfferSchema = z.object({
  body: z.object({
    productId: z.string({ required_error: 'Product ID is required' }).regex(objectIdRegex, 'Invalid Product ID format'),
    offerPrice: z.number({ required_error: 'Offer price is required' }).min(0, 'Offer price cannot be negative'),
  }),
});

export const counterOfferSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid Offer ID format'),
  }),
  body: z.object({
    counterPrice: z.number({ required_error: 'Counter offer price is required' }).min(0, 'Counter price cannot be negative'),
  }),
});

export const offerParamsSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid Offer ID format'),
  }),
});
