import { Order } from './order.model.js';
import { IOrder } from './order.interface.js';
import { FilterQuery, UpdateQuery } from 'mongoose';

export class OrderRepository {
  async create(data: Partial<IOrder>): Promise<IOrder> {
    return (await Order.create(data)).populate('product buyer seller');
  }

  async findById(id: string): Promise<IOrder | null> {
    return await Order.findById(id).populate('product buyer seller pickupSchedule');
  }

  async findOne(filter: FilterQuery<IOrder>): Promise<IOrder | null> {
    return await Order.findOne(filter).populate('product buyer seller pickupSchedule');
  }

  async find(
    filter: FilterQuery<IOrder>,
    skip = 0,
    limit = 10,
    sort: Record<string, 1 | -1> = { createdAt: -1 }
  ): Promise<IOrder[]> {
    return await Order.find(filter)
      .populate('product buyer seller pickupSchedule')
      .sort(sort)
      .skip(skip)
      .limit(limit);
  }

  async countDocuments(filter: FilterQuery<IOrder>): Promise<number> {
    return await Order.countDocuments(filter);
  }

  async updateById(id: string, updateData: UpdateQuery<IOrder>): Promise<IOrder | null> {
    return await Order.findByIdAndUpdate(id, updateData, { new: true, runValidators: true })
      .populate('product buyer seller pickupSchedule');
  }

  async deleteById(id: string): Promise<IOrder | null> {
    return await Order.findByIdAndDelete(id);
  }
}
