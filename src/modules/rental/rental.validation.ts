import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createRentalSchema = z.object({
  body: z.object({
    productId: z.string({ required_error: 'Product ID is required' }).regex(objectIdRegex, 'Invalid Product ID format'),
    rentalDuration: z.number({ required_error: 'Duration in days is required' }).min(1, 'Duration must be at least 1 day'),
    startDate: z.string({ required_error: 'Start date is required' }).refine((val) => !isNaN(Date.parse(val)), {
      message: 'Invalid start date format (must be ISO-8601 date string)',
    }),
  }),
});

export const rentalParamsSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid Rental ID format'),
  }),
});
