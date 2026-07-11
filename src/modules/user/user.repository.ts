import { User } from './user.model.js';
import { IUser } from './user.interface.js';
import { FilterQuery, UpdateQuery } from 'mongoose';

export class UserRepository {
  async findById(id: string): Promise<IUser | null> {
    return await User.findById(id).populate('university department');
  }

  async findOne(filter: FilterQuery<IUser>): Promise<IUser | null> {
    return await User.findOne(filter).populate('university department');
  }

  async find(
    filter: FilterQuery<IUser>,
    skip = 0,
    limit = 10,
    sort: Record<string, 1 | -1> = { createdAt: -1 }
  ): Promise<IUser[]> {
    return await User.find(filter).populate('university department').sort(sort).skip(skip).limit(limit);
  }

  async countDocuments(filter: FilterQuery<IUser>): Promise<number> {
    return await User.countDocuments(filter);
  }

  async updateById(id: string, updateData: UpdateQuery<IUser>): Promise<IUser | null> {
    return await User.findByIdAndUpdate(id, updateData, { new: true, runValidators: true }).populate('university department');
  }

  async deleteById(id: string): Promise<IUser | null> {
    return await User.findByIdAndDelete(id);
  }
}
