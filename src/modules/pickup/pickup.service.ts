import { PickupSchedule } from './pickup.model.js';
import { IPickupSchedule } from './pickup.model.js';
import { Order } from '../order/order.model.js';
import { Rental } from '../rental/rental.model.js';
import { Notification } from '../notification/notification.model.js';
import { ActivityLog } from '../activity/activity.model.js';
import { AppError } from '../../utils/AppError.js';
import { getPaginationMetadata } from '../../utils/pagination.js';
import { PickupScheduleStatus } from '../../constants/enums.js';

export class PickupService {
  async createPickupSchedule(
    userId: string,
    data: Partial<IPickupSchedule>
  ): Promise<IPickupSchedule> {
    const { referenceId, referenceType, location, campus, date, time } = data;

    if (!referenceId || !referenceType) {
      throw new AppError('Reference ID and type (Order/Rental) are required.', 400);
    }

    let isAuthorized = false;
    let sellerId: string | undefined;
    let titleContext = '';

    if (referenceType === 'Order') {
      const order = await Order.findById(referenceId).populate('product');
      if (!order) throw new AppError('Order not found.', 404);

      isAuthorized = order.buyer.toString() === userId || order.seller.toString() === userId;
      sellerId = order.seller.toString();
      titleContext = (order.product as any).title;
    } else if (referenceType === 'Rental') {
      const rental = await Rental.findById(referenceId).populate('product');
      if (!rental) throw new AppError('Rental booking not found.', 404);

      isAuthorized = rental.renter.toString() === userId || rental.owner.toString() === userId;
      sellerId = rental.owner.toString();
      titleContext = (rental.product as any).title;
    }

    if (!isAuthorized) {
      throw new AppError('You are not authorized to schedule pickup for this transaction.', 403);
    }

    const schedule = await PickupSchedule.create({
      referenceId,
      referenceType,
      location,
      campus,
      date,
      time,
      status: PickupScheduleStatus.SCHEDULED,
    });

    // Update parent order if Order type
    if (referenceType === 'Order') {
      await Order.findByIdAndUpdate(referenceId, { $set: { pickupSchedule: schedule._id } });
    }

    // Notify other party
    const recipient = sellerId === userId ? (referenceType === 'Order' ? (await Order.findById(referenceId))?.buyer : (await Rental.findById(referenceId))?.renter) : sellerId;

    if (recipient) {
      await Notification.create({
        recipient: recipient as any,
        sender: userId as any,
        type: 'ORDER',
        title: 'Pickup Scheduled',
        message: `A meetup for "${titleContext}" has been scheduled at ${location} (${campus}) on ${new Date(date as Date).toLocaleDateString()} at ${time}.`,
        targetId: schedule._id.toString(),
      });
    }

    await ActivityLog.create({
      user: userId as any,
      action: 'PICKUP_SCHEDULE',
      details: `Scheduled meetup location: ${location} for transaction ID: ${referenceId}`,
    });

    return schedule;
  }

  async updatePickupSchedule(
    id: string,
    userId: string,
    data: Partial<IPickupSchedule>
  ): Promise<IPickupSchedule> {
    const schedule = await PickupSchedule.findById(id);
    if (!schedule) throw new AppError('Pickup schedule not found.', 404);

    let isAuthorized = false;
    let counterpartId: string | undefined;

    if (schedule.referenceType === 'Order') {
      const order = await Order.findById(schedule.referenceId);
      if (order) {
        isAuthorized = order.buyer.toString() === userId || order.seller.toString() === userId;
        counterpartId = order.buyer.toString() === userId ? order.seller.toString() : order.buyer.toString();
      }
    } else {
      const rental = await Rental.findById(schedule.referenceId);
      if (rental) {
        isAuthorized = rental.renter.toString() === userId || rental.owner.toString() === userId;
        counterpartId = rental.renter.toString() === userId ? rental.owner.toString() : rental.renter.toString();
      }
    }

    if (!isAuthorized) {
      throw new AppError('You are not authorized to update this meetup.', 403);
    }

    const updated = await PickupSchedule.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    if (!updated) throw new AppError('Pickup schedule not found.', 404);

    if (counterpartId) {
      await Notification.create({
        recipient: counterpartId as any,
        sender: userId as any,
        type: 'ORDER',
        title: 'Pickup Schedule Updated',
        message: `The meetup details were changed to: ${updated.location} (${updated.campus}) status: ${updated.status}`,
        targetId: id,
      });
    }

    return updated;
  }

  async getPickupScheduleById(id: string): Promise<IPickupSchedule> {
    const schedule = await PickupSchedule.findById(id);
    if (!schedule) throw new AppError('Pickup schedule not found.', 404);
    return schedule;
  }

  async getAllPickupSchedules(
    query: Record<string, any>,
    page = 1,
    limit = 10,
    currentUser: { id: string; role: string }
  ): Promise<{ schedules: IPickupSchedule[]; pagination: any }> {
    const filter: Record<string, any> = {};

    // Standard users only see schedules belonging to their orders/rentals
    if (!['ADMIN', 'SUPER_ADMIN'].includes(currentUser.role)) {
      const userOrders = await Order.find({ $or: [{ buyer: currentUser.id }, { seller: currentUser.id }] }).select('_id');
      const userRentals = await Rental.find({ $or: [{ renter: currentUser.id }, { owner: currentUser.id }] }).select('_id');
      const txIds = [...userOrders.map((o) => o._id), ...userRentals.map((r) => r._id)];

      filter.referenceId = { $in: txIds };
    } else {
      if (query.campus) filter.campus = query.campus;
      if (query.status) filter.status = query.status;
    }

    const skip = (page - 1) * limit;
    const schedules = await PickupSchedule.find(filter)
      .sort({ date: 1, time: 1 })
      .skip(skip)
      .limit(limit);

    const totalItems = await PickupSchedule.countDocuments(filter);
    const pagination = getPaginationMetadata(totalItems, page, limit);

    return { schedules, pagination };
  }
}
