import { Offer } from './offer.model.js';
import { IOffer } from './offer.interface.js';
import { FilterQuery, UpdateQuery } from 'mongoose';

export class OfferRepository {
  async create(data: Partial<IOffer>): Promise<IOffer> {
    return (await Offer.create(data)).populate('product buyer seller');
  }

  async findById(id: string): Promise<IOffer | null> {
    return await Offer.findById(id).populate('product buyer seller');
  }

  async findOne(filter: FilterQuery<IOffer>): Promise<IOffer | null> {
    return await Offer.findOne(filter).populate('product buyer seller');
  }

  async find(
    filter: FilterQuery<IOffer>,
    skip = 0,
    limit = 10,
    sort: Record<string, 1 | -1> = { createdAt: -1 }
  ): Promise<IOffer[]> {
    return await Offer.find(filter).populate('product buyer seller').sort(sort).skip(skip).limit(limit);
  }

  async countDocuments(filter: FilterQuery<IOffer>): Promise<number> {
    return await Offer.countDocuments(filter);
  }

  async updateById(id: string, updateData: UpdateQuery<IOffer>): Promise<IOffer | null> {
    return await Offer.findByIdAndUpdate(id, updateData, { new: true, runValidators: true })
      .populate('product buyer seller');
  }

  async deleteById(id: string): Promise<IOffer | null> {
    return await Offer.findByIdAndDelete(id);
  }
}
