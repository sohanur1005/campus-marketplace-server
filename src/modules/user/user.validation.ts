import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const updateProfileSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').optional(),
    bio: z.string().max(500, 'Bio cannot exceed 500 characters').optional(),
    phone: z.string().optional(),
    profilePicture: z.string().optional(),
    university: z.string().regex(objectIdRegex, 'Invalid University ID format').optional(),
    department: z.string().regex(objectIdRegex, 'Invalid Department ID format').optional(),
    socialLinks: z.object({
      facebook: z.string().url('Invalid Facebook URL').optional().or(z.literal('')),
      twitter: z.string().url('Invalid Twitter URL').optional().or(z.literal('')),
      linkedin: z.string().url('Invalid LinkedIn URL').optional().or(z.literal('')),
      github: z.string().url('Invalid GitHub URL').optional().or(z.literal('')),
    }).optional(),
  }),
});

export const verifyStudentSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid User ID format'),
  }),
  body: z.object({
    status: z.enum(['APPROVED', 'REJECTED', 'SUSPENDED'], {
      required_error: 'Verification status is required',
    }),
  }),
});

export const userParamsSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid User ID format'),
  }),
});
