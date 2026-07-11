import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createReportSchema = z.object({
  body: z.object({
    targetUser: z.string().regex(objectIdRegex, 'Invalid Target User ID format').optional(),
    targetProduct: z.string().regex(objectIdRegex, 'Invalid Target Product ID format').optional(),
    reason: z.string({ required_error: 'Reason is required' }).min(3, 'Reason must be at least 3 characters'),
    description: z.string({ required_error: 'Description is required' }).min(10, 'Description must be at least 10 characters'),
  }),
});

export const resolveReportSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid Report ID format'),
  }),
  body: z.object({
    action: z.enum(['NONE', 'USER_BANNED', 'PRODUCT_DELETED'], {
      required_error: 'Resolution action is required',
    }),
  }),
});

export const reportParamsSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid Report ID format'),
  }),
});
