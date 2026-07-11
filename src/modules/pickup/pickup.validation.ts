import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createPickupSchema = z.object({
  body: z.object({
    referenceId: z.string({ required_error: 'Reference transaction ID is required' }).regex(objectIdRegex, 'Invalid Reference ID format'),
    referenceType: z.enum(['Order', 'Rental'], { required_error: 'Reference type (Order/Rental) is required' }),
    location: z.string({ required_error: 'Location is required' }).min(2, 'Location must be at least 2 characters'),
    campus: z.string({ required_error: 'Campus is required' }).min(2, 'Campus must be at least 2 characters'),
    date: z.string({ required_error: 'Date is required' }).refine((val) => !isNaN(Date.parse(val)), {
      message: 'Invalid date format (must be ISO-8601 string)',
    }),
    time: z.string({ required_error: 'Time is required' }),
  }),
});

export const updatePickupSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid Pickup ID format'),
  }),
  body: z.object({
    location: z.string().min(2).optional(),
    campus: z.string().min(2).optional(),
    date: z.string().refine((val) => !isNaN(Date.parse(val))).optional(),
    time: z.string().optional(),
    status: z.enum(['SCHEDULED', 'COMPLETED', 'CANCELLED']).optional(),
  }),
});

export const pickupParamsSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid Pickup ID format'),
  }),
});
