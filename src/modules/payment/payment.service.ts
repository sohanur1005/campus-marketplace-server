import { Payment } from './payment.model.js';
import { IPayment } from './payment.model.js';
import { Order } from '../order/order.model.js';
import { Rental } from '../rental/rental.model.js';
import { AppError } from '../../utils/AppError.js';
import { getPaginationMetadata } from '../../utils/pagination.js';
import { PaymentStatus } from '../../constants/enums.js';

export class PaymentService {
  async createPayment(userId: string, data: Partial<IPayment>): Promise<IPayment> {
    const { referenceId, referenceType, amount } = data;

    if (!referenceId || !referenceType || !amount) {
      throw new AppError('Reference ID, Reference Type, and Amount are required.', 400);
    }

    let receiverId: string | undefined;
    if (referenceType === 'Order') {
      const order = await Order.findById(referenceId);
      if (!order) throw new AppError('Order not found.', 404);
      if (order.buyer.toString() !== userId) throw new AppError('Unauthorized payer.', 403);
      receiverId = order.seller.toString();
    } else {
      const rental = await Rental.findById(referenceId);
      if (!rental) throw new AppError('Rental not found.', 404);
      if (rental.renter.toString() !== userId) throw new AppError('Unauthorized payer.', 403);
      receiverId = rental.owner.toString();
    }

    const invoiceNumber = `INV-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const payment = await Payment.create({
      referenceId,
      referenceType,
      payer: userId as any,
      receiver: receiverId as any,
      amount,
      invoiceNumber,
      paymentMethod: 'MOCK_CARD',
      status: PaymentStatus.SUCCESS, // Instantly set to SUCCESS for mock demo
    });

    // Update parent order/rental payment status
    if (referenceType === 'Order') {
      await Order.findByIdAndUpdate(referenceId, { $set: { paymentStatus: PaymentStatus.SUCCESS } });
    }

    return payment;
  }

  async getPaymentById(id: string): Promise<IPayment> {
    const payment = await Payment.findById(id).populate('payer receiver');
    if (!payment) throw new AppError('Payment details not found.', 404);
    return payment;
  }

  async getAllPayments(
    query: Record<string, any>,
    page = 1,
    limit = 10,
    currentUser: { id: string; role: string }
  ): Promise<{ payments: IPayment[]; pagination: any }> {
    const filter: Record<string, any> = {};

    // Standard students can only view payments they paid or received
    if (!['ADMIN', 'SUPER_ADMIN'].includes(currentUser.role)) {
      filter.$or = [{ payer: currentUser.id }, { receiver: currentUser.id }];
    } else {
      if (query.payer) filter.payer = query.payer;
      if (query.receiver) filter.receiver = query.receiver;
      if (query.status) filter.status = query.status;
    }

    const skip = (page - 1) * limit;
    const payments = await Payment.find(filter)
      .populate('payer receiver')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalItems = await Payment.countDocuments(filter);
    const pagination = getPaginationMetadata(totalItems, page, limit);

    return { payments, pagination };
  }
}
