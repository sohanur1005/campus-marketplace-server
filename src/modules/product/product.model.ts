import { Schema, model } from 'mongoose';
import { IProduct } from './product.interface.js';
import { ProductCondition, ProductAvailability, ProductStatus, ProductType } from '../../constants/enums.js';

const productSchema = new Schema<IProduct>(
  {
    title: {
      type: String,
      required: [true, 'Product title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Product category is required'],
    },
    condition: {
      type: String,
      enum: Object.values(ProductCondition),
      required: [true, 'Product condition is required'],
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price cannot be negative'],
    },
    rentalPrice: {
      type: Number,
      min: [0, 'Rental price cannot be negative'],
      default: 0,
    },
    exchangeAvailable: {
      type: Boolean,
      default: false,
    },
    images: {
      type: [String],
      required: [true, 'At least one image is required'],
      validate: {
        validator: (v: string[]) => v.length > 0,
        message: 'A product must have at least one image.',
      },
    },
    campus: {
      type: String,
      required: [true, 'Campus is required'],
      trim: true,
    },
    university: {
      type: Schema.Types.ObjectId,
      ref: 'University',
      required: [true, 'University is required'],
    },
    availability: {
      type: String,
      enum: Object.values(ProductAvailability),
      default: ProductAvailability.AVAILABLE,
    },
    status: {
      type: String,
      enum: Object.values(ProductStatus),
      default: ProductStatus.PENDING,
    },
    productType: {
      type: String,
      enum: Object.values(ProductType),
      required: [true, 'Product type (sale/rent/exchange) is required'],
    },
    seller: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Seller reference is required'],
    },
    views: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
productSchema.index({ title: 'text', description: 'text' });
productSchema.index({ category: 1, status: 1 });
productSchema.index({ university: 1, status: 1 });
productSchema.index({ price: 1 });
productSchema.index({ productType: 1 });
productSchema.index({ availability: 1 });
productSchema.index({ seller: 1 });

export const Product = model<IProduct>('Product', productSchema);
export default Product;
