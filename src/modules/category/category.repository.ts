import { Category } from './category.model.js';
import { ICategory } from './category.interface.js';
import { FilterQuery, UpdateQuery } from 'mongoose';

export class CategoryRepository {
  async create(data: Partial<ICategory>): Promise<ICategory> {
    return await Category.create(data);
  }

  async findById(id: string): Promise<ICategory | null> {
    return await Category.findById(id);
  }

  async findOne(filter: FilterQuery<ICategory>): Promise<ICategory | null> {
    return await Category.findOne(filter);
  }

  async find(
    filter: FilterQuery<ICategory>,
    skip = 0,
    limit = 10,
    sort: Record<string, 1 | -1> = { createdAt: -1 }
  ): Promise<ICategory[]> {
    return await Category.find(filter).sort(sort).skip(skip).limit(limit);
  }

  async countDocuments(filter: FilterQuery<ICategory>): Promise<number> {
    return await Category.countDocuments(filter);
  }

  async updateById(id: string, updateData: UpdateQuery<ICategory>): Promise<ICategory | null> {
    return await Category.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
  }

  async deleteById(id: string): Promise<ICategory | null> {
    return await Category.findByIdAndDelete(id);
  }
}
