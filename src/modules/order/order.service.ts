import { OrderRepository } from './order.repository.js';
import { IOrder } from './order.interface.js';
import { Product } from '../product/product.model.js';
import { Offer } from '../offer/offer.model.js';
import { User } from '../user/user.model.js';
import { Payment } from '../payment/payment.model.js';
import { Notification } from '../notification/notification.model.js';
import { ActivityLog } from '../activity/activity.model.js';
import { AppError } from '../../utils/AppError.js';
import { getPaginationMetadata } from '../../utils/pagination.js';
import { OrderStatus, PaymentStatus } from '../../constants/enums.js';

export class OrderService {
  private repository = new OrderRepository();

  async createOrder(buyerId: string, productId: string, offerId?: string): Promise<IOrder> {
    const product = await Product.findById(productId);
    if (!product) throw new AppError('Product not found.', 404);

    if (product.status !== 'APPROVED') {
      throw new AppError('Product is not approved for sale.', 400);
    }

    if (product.availability !== 'AVAILABLE') {
      throw new AppError('Product is not available for purchase.', 400);
    }

    if (product.seller.toString() === buyerId) {
      throw new AppError('You cannot buy your own product.', 400);
    }

    let finalPrice = product.price;

    if (offerId) {
      const offer = await Offer.findById(offerId);
      if (!offer) throw new AppError('Referenced offer not found.', 404);

      if (offer.status !== 'ACCEPTED') {
        throw new AppError('Referenced offer has not been accepted.', 400);
      }

      if (offer.buyer.toString() !== buyerId || offer.product.toString() !== productId) {
        throw new AppError('Offer details mismatch.', 400);
      }

      finalPrice = offer.offerPrice;
    }

    // Set product status to RESERVED to hold it
    product.availability = 'RESERVED';
    await product.save();

    const order = await this.repository.create({
      product: productId as any,
      buyer: buyerId as any,
      seller: product.seller,
      offer: offerId ? (offerId as any) : undefined,
      totalAmount: finalPrice,
      orderStatus: OrderStatus.PENDING,
      paymentStatus: PaymentStatus.PENDING,
    });

    // Create a demo payment entry
    const invoiceNumber = `INV-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    await Payment.create({
      referenceId: order._id,
      referenceType: 'Order',
      payer: buyerId as any,
      receiver: product.seller,
      amount: finalPrice,
      invoiceNumber,
      paymentMethod: 'MOCK_CARD',
      status: PaymentStatus.PENDING,
    });

    // Notify seller
    await Notification.create({
      recipient: product.seller,
      sender: buyerId as any,
      type: 'ORDER',
      title: 'New Order Received',
      message: `A student created an order for "${product.title}" ($${finalPrice})`,
      targetId: order._id.toString(),
    });

    await ActivityLog.create({
      user: buyerId as any,
      action: 'ORDER_CREATE',
      details: `Created order for product: ${product.title} ($${finalPrice})`,
    });

    return order;
  }

  async cancelOrder(orderId: string, userId: string, userRole: string): Promise<IOrder> {
    const order = await this.repository.findById(orderId);
    if (!order) throw new AppError('Order not found.', 404);

    if (order.orderStatus !== OrderStatus.PENDING) {
      throw new AppError(`Cannot cancel order in ${order.orderStatus} status.`, 400);
    }

    const isBuyer = order.buyer._id.toString() === userId;
    const isSeller = order.seller._id.toString() === userId;
    const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(userRole);

    if (!isBuyer && !isSeller && !isAdmin) {
      throw new AppError('You are not authorized to cancel this order.', 403);
    }

    order.orderStatus = OrderStatus.CANCELLED;
    await order.save();

    // Release the product availability back to AVAILABLE
    const product = await Product.findById(order.product._id);
    if (product) {
      product.availability = 'AVAILABLE';
      await product.save();
    }

    // Cancel mock payment
    await Payment.findOneAndUpdate(
      { referenceId: order._id, referenceType: 'Order' },
      { $set: { status: PaymentStatus.FAILED } }
    );

    // Notify other party
    const recipient = isBuyer ? order.seller._id : order.buyer._id;
    await Notification.create({
      recipient: recipient as any,
      sender: userId as any,
      type: 'ORDER',
      title: 'Order Cancelled',
      message: `Order for "${(order.product as any).title}" has been cancelled.`,
      targetId: order._id.toString(),
    });

    await ActivityLog.create({
      user: userId as any,
      action: 'ORDER_CANCEL',
      details: `Cancelled order ID: ${orderId}`,
    });

    return order;
  }

  async completeOrder(orderId: string, userId: string): Promise<IOrder> {
    const order = await this.repository.findById(orderId);
    if (!order) throw new AppError('Order not found.', 404);

    if (order.orderStatus !== OrderStatus.PENDING) {
      throw new AppError(`Cannot complete order in ${order.orderStatus} status.`, 400);
    }

    // Only buyer or seller can trigger completion
    const isBuyer = order.buyer._id.toString() === userId;
    const isSeller = order.seller._id.toString() === userId;

    if (!isBuyer && !isSeller) {
      throw new AppError('You are not authorized to complete this order.', 403);
    }

    // Mark order status and payment status complete
    order.orderStatus = OrderStatus.COMPLETED;
    order.paymentStatus = PaymentStatus.SUCCESS;
    await order.save();

    // Mark product as SOLD
    const product = await Product.findById(order.product._id);
    if (product) {
      product.availability = 'SOLD';
      await product.save();
    }

    // Update demo payment status
    await Payment.findOneAndUpdate(
      { referenceId: order._id, referenceType: 'Order' },
      { $set: { status: PaymentStatus.SUCCESS } }
    );

    // Update transaction statistics for buyer and seller
    await User.findByIdAndUpdate(order.buyer._id, {
      $inc: { 'transactionSummary.totalPurchases': 1 },
    });
    await User.findByIdAndUpdate(order.seller._id, {
      $inc: { 'transactionSummary.totalSales': 1 },
    });

    // Notify counterpart
    const recipient = isBuyer ? order.seller._id : order.buyer._id;
    await Notification.create({
      recipient: recipient as any,
      sender: userId as any,
      type: 'ORDER',
      title: 'Order Completed!',
      message: `Order for "${(order.product as any).title}" is marked as complete. Thank you!`,
      targetId: order._id.toString(),
    });

    await ActivityLog.create({
      user: userId as any,
      action: 'ORDER_COMPLETE',
      details: `Completed order ID: ${orderId}`,
    });

    return order;
  }

  async getOrderById(id: string): Promise<IOrder> {
    const order = await this.repository.findById(id);
    if (!order) throw new AppError('Order not found.', 404);
    return order;
  }

  async getAllOrders(
    query: Record<string, any>,
    page = 1,
    limit = 10,
    currentUser: { id: string; role: string }
  ): Promise<{ orders: IOrder[]; pagination: any }> {
    const filter: Record<string, any> = {};

    // Users view their own orders
    if (!['ADMIN', 'SUPER_ADMIN'].includes(currentUser.role)) {
      filter.$or = [{ buyer: currentUser.id }, { seller: currentUser.id }];
    } else {
      if (query.buyer) filter.buyer = query.buyer;
      if (query.seller) filter.seller = query.seller;
    }

    if (query.orderStatus) {
      filter.orderStatus = query.orderStatus;
    }
    if (query.paymentStatus) {
      filter.paymentStatus = query.paymentStatus;
    }

    const skip = (page - 1) * limit;
    const orders = await this.repository.find(filter, skip, limit);
    const totalItems = await this.repository.countDocuments(filter);
    const pagination = getPaginationMetadata(totalItems, page, limit);

    return { orders, pagination };
  }
}
