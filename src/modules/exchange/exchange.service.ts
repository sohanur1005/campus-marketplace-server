import { ExchangeRepository } from './exchange.repository.js';
import { IExchange } from './exchange.interface.js';
import { Product } from '../product/product.model.js';
import { User } from '../user/user.model.js';
import { Notification } from '../notification/notification.model.js';
import { ActivityLog } from '../activity/activity.model.js';
import { AppError } from '../../utils/AppError.js';
import { getPaginationMetadata } from '../../utils/pagination.js';
import { ExchangeStatus } from '../../constants/enums.js';

export class ExchangeService {
  private repository = new ExchangeRepository();

  async createExchangeRequest(
    requesterId: string,
    targetProductId: string,
    requestingProductId: string,
    proposedItems: string[]
  ): Promise<IExchange> {
    const targetProduct = await Product.findById(targetProductId);
    if (!targetProduct) throw new AppError('Target product not found.', 404);

    if (targetProduct.availability !== 'AVAILABLE' || targetProduct.status !== 'APPROVED') {
      throw new AppError('Target product is not available for exchange.', 400);
    }

    const requestingProduct = await Product.findById(requestingProductId);
    if (!requestingProduct) throw new AppError('Requesting product not found.', 404);

    if (requestingProduct.seller.toString() !== requesterId) {
      throw new AppError('You do not own the product you are proposing to exchange.', 403);
    }

    if (requestingProduct.availability !== 'AVAILABLE') {
      throw new AppError('Your proposed product is already reserved or traded.', 400);
    }

    if (targetProduct.seller.toString() === requesterId) {
      throw new AppError('You cannot trade products with yourself.', 400);
    }

    const exchange = await this.repository.create({
      requestingProduct: requestingProductId as any,
      targetProduct: targetProductId as any,
      requester: requesterId as any,
      owner: targetProduct.seller,
      proposedItems,
      status: ExchangeStatus.REQUESTED,
    });

    // Notify owner
    await Notification.create({
      recipient: targetProduct.seller,
      sender: requesterId as any,
      type: 'EXCHANGE',
      title: 'New Exchange Request',
      message: `A student requested to trade your "${targetProduct.title}" for their "${requestingProduct.title}".`,
      targetId: exchange._id.toString(),
    });

    await ActivityLog.create({
      user: requesterId as any,
      action: 'EXCHANGE_REQUEST',
      details: `Requested exchange for product: ${targetProduct.title} using: ${requestingProduct.title}`,
    });

    return exchange;
  }

  async acceptExchange(exchangeId: string, userId: string): Promise<IExchange> {
    const exchange = await this.repository.findById(exchangeId);
    if (!exchange) throw new AppError('Exchange request not found.', 404);

    if (exchange.owner._id.toString() !== userId) {
      throw new AppError('You are not authorized to accept this exchange.', 403);
    }

    if (exchange.status !== ExchangeStatus.REQUESTED && exchange.status !== ExchangeStatus.COUNTERED) {
      throw new AppError(`Cannot accept exchange with status: ${exchange.status}`, 400);
    }

    exchange.status = ExchangeStatus.ACCEPTED;
    await exchange.save();

    // Lock both products to RESERVED
    await Product.findByIdAndUpdate(exchange.targetProduct._id, { $set: { availability: 'RESERVED' } });
    await Product.findByIdAndUpdate(exchange.requestingProduct._id, { $set: { availability: 'RESERVED' } });

    // Notify requester
    await Notification.create({
      recipient: exchange.requester._id as any,
      sender: userId as any,
      type: 'EXCHANGE',
      title: 'Exchange Request Accepted!',
      message: `Your exchange proposal for "${(exchange.targetProduct as any).title}" has been accepted.`,
      targetId: exchange._id.toString(),
    });

    await ActivityLog.create({
      user: userId as any,
      action: 'EXCHANGE_ACCEPT',
      details: `Accepted exchange ID: ${exchangeId}`,
    });

    return exchange;
  }

  async rejectExchange(exchangeId: string, userId: string): Promise<IExchange> {
    const exchange = await this.repository.findById(exchangeId);
    if (!exchange) throw new AppError('Exchange request not found.', 404);

    if (exchange.owner._id.toString() !== userId && exchange.requester._id.toString() !== userId) {
      throw new AppError('You are not authorized to reject this exchange.', 403);
    }

    exchange.status = ExchangeStatus.REJECTED;
    await exchange.save();

    const recipient = exchange.owner._id.toString() === userId ? exchange.requester._id : exchange.owner._id;

    // Notify counterpart
    await Notification.create({
      recipient: recipient as any,
      sender: userId as any,
      type: 'EXCHANGE',
      title: 'Exchange Proposal Declined',
      message: `Exchange proposal for "${(exchange.targetProduct as any).title}" has been declined.`,
      targetId: exchange._id.toString(),
    });

    return exchange;
  }

  async counterExchange(exchangeId: string, userId: string, proposedItems: string[]): Promise<IExchange> {
    const exchange = await this.repository.findById(exchangeId);
    if (!exchange) throw new AppError('Exchange request not found.', 404);

    const isRequester = exchange.requester._id.toString() === userId;
    const isOwner = exchange.owner._id.toString() === userId;

    if (!isRequester && !isOwner) {
      throw new AppError('You are not authorized to counter this exchange.', 403);
    }

    exchange.status = ExchangeStatus.COUNTERED;
    exchange.proposedItems = proposedItems;
    await exchange.save();

    const recipient = isRequester ? exchange.owner._id : exchange.requester._id;

    // Notify counterpart
    await Notification.create({
      recipient: recipient as any,
      sender: userId as any,
      type: 'EXCHANGE',
      title: 'Exchange Proposal Countered',
      message: `A counter-proposal was submitted for "${(exchange.targetProduct as any).title}".`,
      targetId: exchange._id.toString(),
    });

    return exchange;
  }

  async completeExchange(exchangeId: string, userId: string): Promise<IExchange> {
    const exchange = await this.repository.findById(exchangeId);
    if (!exchange) throw new AppError('Exchange request not found.', 404);

    if (exchange.status !== ExchangeStatus.ACCEPTED) {
      throw new AppError(`Cannot complete exchange with status: ${exchange.status}`, 400);
    }

    const isRequester = exchange.requester._id.toString() === userId;
    const isOwner = exchange.owner._id.toString() === userId;

    if (!isRequester && !isOwner) {
      throw new AppError('You are not authorized to complete this exchange.', 403);
    }

    // Mark complete
    exchange.status = ExchangeStatus.COMPLETED;
    await exchange.save();

    // Set product status to EXCHANGED
    await Product.findByIdAndUpdate(exchange.targetProduct._id, { $set: { availability: 'EXCHANGED' } });
    await Product.findByIdAndUpdate(exchange.requestingProduct._id, { $set: { availability: 'EXCHANGED' } });

    // Update user stats
    await User.findByIdAndUpdate(exchange.requester._id, { $inc: { 'transactionSummary.totalExchanges': 1 } });
    await User.findByIdAndUpdate(exchange.owner._id, { $inc: { 'transactionSummary.totalExchanges': 1 } });

    // Notify counterpart
    const recipient = isRequester ? exchange.owner._id : exchange.requester._id;
    await Notification.create({
      recipient: recipient as any,
      sender: userId as any,
      type: 'EXCHANGE',
      title: 'Exchange Completed!',
      message: `The trade of items has been successfully finalized. Thank you!`,
      targetId: exchange._id.toString(),
    });

    await ActivityLog.create({
      user: userId as any,
      action: 'EXCHANGE_COMPLETE',
      details: `Completed exchange trade ID: ${exchangeId}`,
    });

    return exchange;
  }

  async getExchangeById(id: string): Promise<IExchange> {
    const exchange = await this.repository.findById(id);
    if (!exchange) throw new AppError('Exchange not found.', 404);
    return exchange;
  }

  async getAllExchanges(
    query: Record<string, any>,
    page = 1,
    limit = 10,
    currentUser: { id: string; role: string }
  ): Promise<{ exchanges: IExchange[]; pagination: any }> {
    const filter: Record<string, any> = {};

    if (!['ADMIN', 'SUPER_ADMIN'].includes(currentUser.role)) {
      filter.$or = [{ requester: currentUser.id }, { owner: currentUser.id }];
    } else {
      if (query.requester) filter.requester = query.requester;
      if (query.owner) filter.owner = query.owner;
    }

    if (query.status) {
      filter.status = query.status;
    }

    const skip = (page - 1) * limit;
    const exchanges = await this.repository.find(filter, skip, limit);
    const totalItems = await this.repository.countDocuments(filter);
    const pagination = getPaginationMetadata(totalItems, page, limit);

    return { exchanges, pagination };
  }
}
