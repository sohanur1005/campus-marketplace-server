import { Department } from './department.model.js';
import { IDepartment } from './department.interface.js';
import { FilterQuery, UpdateQuery } from 'mongoose';

export class DepartmentRepository {
  async create(data: Partial<IDepartment>): Promise<IDepartment> {
    return await Department.create(data);
  }

  async findById(id: string): Promise<IDepartment | null> {
    return await Department.findById(id).populate('university');
  }

  async findOne(filter: FilterQuery<IDepartment>): Promise<IDepartment | null> {
    return await Department.findOne(filter).populate('university');
  }

  async find(
    filter: FilterQuery<IDepartment>,
    skip = 0,
    limit = 10,
    sort: Record<string, 1 | -1> = { createdAt: -1 }
  ): Promise<IDepartment[]> {
    return await Department.find(filter).populate('university').sort(sort).skip(skip).limit(limit);
  }

  async countDocuments(filter: FilterQuery<IDepartment>): Promise<number> {
    return await Department.countDocuments(filter);
  }

  async updateById(id: string, updateData: UpdateQuery<IDepartment>): Promise<IDepartment | null> {
    return await Department.findByIdAndUpdate(id, updateData, { new: true, runValidators: true }).populate('university');
  }

  async deleteById(id: string): Promise<IDepartment | null> {
    return await Department.findByIdAndDelete(id);
  }
}
