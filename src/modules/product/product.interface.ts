import { Document, Types } from 'mongoose';
import { ProductCondition, ProductAvailability, ProductStatus, ProductType } from '../../constants/enums.js';

export interface IProduct extends Document {
  title: string;
  description: string;
  category: Types.ObjectId;
  condition: keyof typeof ProductCondition;
  price: number;
  rentalPrice?: number;
  exchangeAvailable: boolean;
  images: string[];
  campus: string;
  university: Types.ObjectId;
  availability: keyof typeof ProductAvailability;
  status: keyof typeof ProductStatus;
  productType: keyof typeof ProductType;
  seller: Types.ObjectId;
  views: number;
  createdAt: Date;
  updatedAt: Date;
}
