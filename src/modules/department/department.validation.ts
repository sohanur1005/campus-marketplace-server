import { z } from 'zod';

export const createDepartmentSchema = z.object({
  body: z.object({
    name: z.string({ required_error: 'Department name is required' }).min(2, 'Name must be at least 2 characters'),
    shortCode: z.string({ required_error: 'Short code is required' }).min(2, 'Short code must be at least 2 characters'),
    university: z.string({ required_error: 'University reference is required' }).regex(/^[0-9a-fA-F]{24}$/, 'Invalid University ID format'),
    status: z.enum(['ACTIVE', 'INACTIVE']).default('ACTIVE'),
  }),
});

export const updateDepartmentSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Department ID format'),
  }),
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').optional(),
    shortCode: z.string().min(2, 'Short code must be at least 2 characters').optional(),
    university: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid University ID format').optional(),
    status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
  }),
});

export const getDepartmentByIdSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Department ID format'),
  }),
});
