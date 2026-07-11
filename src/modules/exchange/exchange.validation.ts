import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createExchangeSchema = z.object({
  body: z.object({
    targetProductId: z.string({ required_error: 'Target product ID is required' }).regex(objectIdRegex, 'Invalid target product ID format'),
    requestingProductId: z.string({ required_error: 'Requesting product ID is required' }).regex(objectIdRegex, 'Invalid requesting product ID format'),
    proposedItems: z.array(z.string()).default([]),
  }),
});

export const counterExchangeSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid Exchange ID format'),
  }),
  body: z.object({
    proposedItems: z.array(z.string({ required_error: 'Proposed item description is required' })).nonempty('At least one proposed item/cash must be detailed'),
  }),
});

export const exchangeParamsSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid Exchange ID format'),
  }),
});
