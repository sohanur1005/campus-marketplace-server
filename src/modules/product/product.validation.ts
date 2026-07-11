import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createProductSchema = z.object({
  body: z.object({
    title: z.string({ required_error: 'Title is required' }).min(3, 'Title must be at least 3 characters'),
    description: z.string({ required_error: 'Description is required' }).min(10, 'Description must be at least 10 characters'),
    category: z.string({ required_error: 'Category is required' }).regex(objectIdRegex, 'Invalid Category ID format'),
    condition: z.enum(['NEW', 'LIKE_NEW', 'GOOD', 'FAIR'], { required_error: 'Condition is required' }),
    price: z.preprocess((val) => (val === undefined ? undefined : Number(val)), z.number().min(0, 'Price cannot be negative')),
    rentalPrice: z.preprocess((val) => (val === undefined || val === '' ? 0 : Number(val)), z.number().min(0, 'Rental price cannot be negative').optional()),
    exchangeAvailable: z.preprocess((val) => val === 'true' || val === true, z.boolean()).default(false),
    campus: z.string({ required_error: 'Campus is required' }).min(2, 'Campus must be at least 2 characters'),
    university: z.string({ required_error: 'University is required' }).regex(objectIdRegex, 'Invalid University ID format'),
    productType: z.enum(['SALE', 'RENT', 'EXCHANGE'], { required_error: 'Product type is required' }),
  }),
});

export const updateProductSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid Product ID format'),
  }),
  body: z.object({
    title: z.string().min(3).optional(),
    description: z.string().min(10).optional(),
    category: z.string().regex(objectIdRegex).optional(),
    condition: z.enum(['NEW', 'LIKE_NEW', 'GOOD', 'FAIR']).optional(),
    price: z.preprocess((val) => (val === undefined ? undefined : Number(val)), z.number().min(0).optional()),
    rentalPrice: z.preprocess((val) => (val === undefined ? undefined : Number(val)), z.number().min(0).optional()),
    exchangeAvailable: z.preprocess((val) => val === 'true' || val === true, z.boolean()).optional(),
    campus: z.string().min(2).optional(),
    university: z.string().regex(objectIdRegex).optional(),
    availability: z.enum(['AVAILABLE', 'RESERVED', 'SOLD', 'RENTED', 'EXCHANGED']).optional(),
    status: z.enum(['DRAFT', 'PENDING', 'APPROVED', 'REJECTED']).optional(),
    productType: z.enum(['SALE', 'RENT', 'EXCHANGE']).optional(),
  }),
});

export const productParamsSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid Product ID format'),
  }),
});
