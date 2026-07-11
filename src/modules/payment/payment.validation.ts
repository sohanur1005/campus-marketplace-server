import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createPaymentSchema = z.object({
  body: z.object({
    referenceId: z.string({ required_error: 'Reference ID is required' }).regex(objectIdRegex, 'Invalid Reference ID format'),
    referenceType: z.enum(['Order', 'Rental'], { required_error: 'Reference type (Order/Rental) is required' }),
    amount: z.number({ required_error: 'Amount is required' }).min(0, 'Amount cannot be negative'),
  }),
});

export const paymentParamsSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid Payment ID format'),
  }),
});
