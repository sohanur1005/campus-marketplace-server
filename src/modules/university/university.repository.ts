import { University } from './university.model.js';
import { IUniversity } from './university.interface.js';
import { FilterQuery, UpdateQuery } from 'mongoose';

export class UniversityRepository {
  async create(data: Partial<IUniversity>): Promise<IUniversity> {
    return await University.create(data);
  }

  async findById(id: string): Promise<IUniversity | null> {
    return await University.findById(id);
  }

  async findOne(filter: FilterQuery<IUniversity>): Promise<IUniversity | null> {
    return await University.findOne(filter);
  }

  async find(
    filter: FilterQuery<IUniversity>,
    skip = 0,
    limit = 10,
    sort: Record<string, 1 | -1> = { createdAt: -1 }
  ): Promise<IUniversity[]> {
    return await University.find(filter).sort(sort).skip(skip).limit(limit);
  }

  async countDocuments(filter: FilterQuery<IUniversity>): Promise<number> {
    return await University.countDocuments(filter);
  }

  async updateById(id: string, updateData: UpdateQuery<IUniversity>): Promise<IUniversity | null> {
    return await University.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
  }

  async deleteById(id: string): Promise<IUniversity | null> {
    return await University.findByIdAndDelete(id);
  }
}
