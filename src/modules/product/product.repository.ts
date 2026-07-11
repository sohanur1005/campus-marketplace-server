import { Product } from './product.model.js';
import { IProduct } from './product.interface.js';
import { FilterQuery, UpdateQuery } from 'mongoose';

export class ProductRepository {
  async create(data: Partial<IProduct>): Promise<IProduct> {
    return (await Product.create(data)).populate('category university seller');
  }

  async findById(id: string): Promise<IProduct | null> {
    return await Product.findById(id).populate('category university seller');
  }

  async findOne(filter: FilterQuery<IProduct>): Promise<IProduct | null> {
    return await Product.findOne(filter).populate('category university seller');
  }

  async find(
    filter: FilterQuery<IProduct>,
    skip = 0,
    limit = 10,
    sort: Record<string, any> = { createdAt: -1 }
  ): Promise<IProduct[]> {
    return await Product.find(filter)
      .populate('category university seller')
      .sort(sort)
      .skip(skip)
      .limit(limit);
  }

  async countDocuments(filter: FilterQuery<IProduct>): Promise<number> {
    return await Product.countDocuments(filter);
  }

  async updateById(id: string, updateData: UpdateQuery<IProduct>): Promise<IProduct | null> {
    return await Product.findByIdAndUpdate(id, updateData, { new: true, runValidators: true })
      .populate('category university seller');
  }

  async deleteById(id: string): Promise<IProduct | null> {
    return await Product.findByIdAndDelete(id);
  }

  async incrementViews(id: string): Promise<void> {
    await Product.findByIdAndUpdate(id, { $inc: { views: 1 } });
  }
}
