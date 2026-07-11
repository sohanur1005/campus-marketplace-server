import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const sendMessageSchema = z.object({
  body: z.object({
    chatId: z.string({ required_error: 'Chat ID is required' }).regex(objectIdRegex, 'Invalid Chat ID format'),
    content: z.string().optional().default(''),
  }),
});

export const getMessagesSchema = z.object({
  params: z.object({
    chatId: z.string().regex(objectIdRegex, 'Invalid Chat ID format'),
  }),
});

export const messageParamsSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid Message ID format'),
  }),
});
