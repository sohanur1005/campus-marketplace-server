import { Rental } from './rental.model.js';
import { IRental } from './rental.interface.js';
import { FilterQuery, UpdateQuery } from 'mongoose';

export class RentalRepository {
  async create(data: Partial<IRental>): Promise<IRental> {
    return (await Rental.create(data)).populate('product renter owner');
  }

  async findById(id: string): Promise<IRental | null> {
    return await Rental.findById(id).populate('product renter owner');
  }

  async findOne(filter: FilterQuery<IRental>): Promise<IRental | null> {
    return await Rental.findOne(filter).populate('product renter owner');
  }

  async find(
    filter: FilterQuery<IRental>,
    skip = 0,
    limit = 10,
    sort: Record<string, 1 | -1> = { createdAt: -1 }
  ): Promise<IRental[]> {
    return await Rental.find(filter).populate('product renter owner').sort(sort).skip(skip).limit(limit);
  }

  async countDocuments(filter: FilterQuery<IRental>): Promise<number> {
    return await Rental.countDocuments(filter);
  }

  async updateById(id: string, updateData: UpdateQuery<IRental>): Promise<IRental | null> {
    return await Rental.findByIdAndUpdate(id, updateData, { new: true, runValidators: true })
      .populate('product renter owner');
  }

  async deleteById(id: string): Promise<IRental | null> {
    return await Rental.findByIdAndDelete(id);
  }
}
