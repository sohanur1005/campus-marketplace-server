import { Exchange } from './exchange.model.js';
import { IExchange } from './exchange.interface.js';
import { FilterQuery, UpdateQuery } from 'mongoose';

export class ExchangeRepository {
  async create(data: Partial<IExchange>): Promise<IExchange> {
    return (await Exchange.create(data)).populate('requestingProduct targetProduct requester owner');
  }

  async findById(id: string): Promise<IExchange | null> {
    return await Exchange.findById(id).populate('requestingProduct targetProduct requester owner');
  }

  async findOne(filter: FilterQuery<IExchange>): Promise<IExchange | null> {
    return await Exchange.findOne(filter).populate('requestingProduct targetProduct requester owner');
  }

  async find(
    filter: FilterQuery<IExchange>,
    skip = 0,
    limit = 10,
    sort: Record<string, 1 | -1> = { createdAt: -1 }
  ): Promise<IExchange[]> {
    return await Exchange.find(filter)
      .populate('requestingProduct targetProduct requester owner')
      .sort(sort)
      .skip(skip)
      .limit(limit);
  }

  async countDocuments(filter: FilterQuery<IExchange>): Promise<number> {
    return await Exchange.countDocuments(filter);
  }

  async updateById(id: string, updateData: UpdateQuery<IExchange>): Promise<IExchange | null> {
    return await Exchange.findByIdAndUpdate(id, updateData, { new: true, runValidators: true })
      .populate('requestingProduct targetProduct requester owner');
  }

  async deleteById(id: string): Promise<IExchange | null> {
    return await Exchange.findByIdAndDelete(id);
  }
}
