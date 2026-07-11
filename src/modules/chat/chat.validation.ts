import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createChatSchema = z.object({
  body: z.object({
    recipientId: z.string({ required_error: 'Recipient ID is required' }).regex(objectIdRegex, 'Invalid Recipient ID format'),
  }),
});

export const chatParamsSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid Chat ID format'),
  }),
});
