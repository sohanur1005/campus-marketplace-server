import { z } from 'zod';

export const createUniversitySchema = z.object({
  body: z.object({
    name: z.string({ required_error: 'University name is required' }).min(2, 'Name must be at least 2 characters'),
    campus: z.string({ required_error: 'Campus is required' }).min(2, 'Campus must be at least 2 characters'),
    departments: z.array(z.string()).default([]),
    status: z.enum(['ACTIVE', 'INACTIVE']).default('ACTIVE'),
  }),
});

export const updateUniversitySchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid University ID format'),
  }),
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').optional(),
    campus: z.string().min(2, 'Campus must be at least 2 characters').optional(),
    departments: z.array(z.string()).optional(),
    status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
  }),
});

export const getUniversityByIdSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid University ID format'),
  }),
});
