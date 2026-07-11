import { OfferRepository } from './offer.repository.js';
import { IOffer } from './offer.interface.js';
import { Offer } from './offer.model.js';
import { Product } from '../product/product.model.js';
import { Notification } from '../notification/notification.model.js';
import { ActivityLog } from '../activity/activity.model.js';
import { AppError } from '../../utils/AppError.js';
import { getPaginationMetadata } from '../../utils/pagination.js';
import { OfferStatus } from '../../constants/enums.js';

export class OfferService {
  private repository = new OfferRepository();

  async createOffer(userId: string, productId: string, offerPrice: number): Promise<IOffer> {
    const product = await Product.findById(productId);
    if (!product) throw new AppError('Product not found.', 404);

    if (product.availability !== 'AVAILABLE') {
      throw new AppError('Product is no longer available.', 400);
    }

    if (product.seller.toString() === userId) {
      throw new AppError('You cannot make an offer on your own product.', 400);
    }

    // Check for existing pending/countered offer
    const existing = await this.repository.findOne({
      product: productId,
      buyer: userId,
      status: { $in: [OfferStatus.PENDING, OfferStatus.COUNTERED] },
    });

    if (existing) {
      throw new AppError('You already have an active offer for this product.', 400);
    }

    const offer = await this.repository.create({
      product: productId as any,
      buyer: userId as any,
      seller: product.seller,
      offerPrice,
      status: OfferStatus.PENDING,
      history: [{ price: offerPrice, sender: userId as any, timestamp: new Date() }],
    });

    // Notify seller
    await Notification.create({
      recipient: product.seller,
      sender: userId as any,
      type: 'OFFER',
      title: 'New Offer Received',
      message: `A student offered $${offerPrice} for your product: ${product.title}`,
      targetId: offer._id.toString(),
    });

    await ActivityLog.create({
      user: userId as any,
      action: 'OFFER_SEND',
      details: `Submitted offer of $${offerPrice} for product: ${product.title}`,
    });

    return offer;
  }

  async acceptOffer(offerId: string, userId: string): Promise<IOffer> {
    const offer = await this.repository.findById(offerId);
    if (!offer) throw new AppError('Offer not found.', 404);

    // Only seller can accept a standard buyer offer
    if (offer.seller._id.toString() !== userId) {
      throw new AppError('You are not authorized to accept this offer.', 403);
    }

    if (offer.status !== OfferStatus.PENDING && offer.status !== OfferStatus.COUNTERED) {
      throw new AppError(`Cannot accept offer with status: ${offer.status}`, 400);
    }

    offer.status = OfferStatus.ACCEPTED;
    await offer.save();

    // Reject all other pending offers for this product
    await Offer.updateMany(
      {
        _id: { $ne: offerId },
        product: offer.product._id,
        status: { $in: [OfferStatus.PENDING, OfferStatus.COUNTERED] },
      },
      {
        $set: { status: OfferStatus.REJECTED },
      }
    );

    // Notify buyer
    await Notification.create({
      recipient: offer.buyer._id as any,
      sender: userId as any,
      type: 'OFFER',
      title: 'Offer Accepted!',
      message: `Your offer for "${(offer.product as any).title}" was accepted.`,
      targetId: offer._id.toString(),
    });

    await ActivityLog.create({
      user: userId as any,
      action: 'OFFER_ACCEPT',
      details: `Accepted offer ID: ${offerId} for product: ${(offer.product as any).title}`,
    });

    return offer;
  }

  async rejectOffer(offerId: string, userId: string): Promise<IOffer> {
    const offer = await this.repository.findById(offerId);
    if (!offer) throw new AppError('Offer not found.', 404);

    if (offer.seller._id.toString() !== userId && offer.buyer._id.toString() !== userId) {
      throw new AppError('You are not authorized to reject this offer.', 403);
    }

    offer.status = OfferStatus.REJECTED;
    await offer.save();

    const recipient = offer.seller._id.toString() === userId ? offer.buyer._id : offer.seller._id;

    await Notification.create({
      recipient: recipient as any,
      sender: userId as any,
      type: 'OFFER',
      title: 'Offer Rejected',
      message: `The offer for "${(offer.product as any).title}" has been declined.`,
      targetId: offer._id.toString(),
    });

    return offer;
  }

  async counterOffer(offerId: string, userId: string, counterPrice: number): Promise<IOffer> {
    const offer = await this.repository.findById(offerId);
    if (!offer) throw new AppError('Offer not found.', 404);

    const isBuyer = offer.buyer._id.toString() === userId;
    const isSeller = offer.seller._id.toString() === userId;

    if (!isBuyer && !isSeller) {
      throw new AppError('You are not authorized to counter this offer.', 403);
    }

    offer.status = OfferStatus.COUNTERED;
    offer.counterOfferPrice = counterPrice;
    offer.history.push({
      price: counterPrice,
      sender: userId as any,
      timestamp: new Date(),
    });

    await offer.save();

    const recipient = isBuyer ? offer.seller._id : offer.buyer._id;

    await Notification.create({
      recipient: recipient as any,
      sender: userId as any,
      type: 'OFFER',
      title: 'Counter Offer Proposed',
      message: `A counter-offer of $${counterPrice} was proposed for "${(offer.product as any).title}".`,
      targetId: offer._id.toString(),
    });

    return offer;
  }

  async cancelOffer(offerId: string, userId: string): Promise<IOffer> {
    const offer = await this.repository.findById(offerId);
    if (!offer) throw new AppError('Offer not found.', 404);

    if (offer.buyer._id.toString() !== userId) {
      throw new AppError('Only the buyer can cancel their offer.', 403);
    }

    offer.status = OfferStatus.CANCELLED;
    await offer.save();

    await Notification.create({
      recipient: offer.seller._id as any,
      sender: userId as any,
      type: 'OFFER',
      title: 'Offer Cancelled',
      message: `The offer for "${(offer.product as any).title}" was cancelled by the buyer.`,
      targetId: offer._id.toString(),
    });

    return offer;
  }

  async getOfferById(id: string): Promise<IOffer> {
    const offer = await this.repository.findById(id);
    if (!offer) throw new AppError('Offer not found.', 404);
    return offer;
  }

  async getAllOffers(
    query: Record<string, any>,
    page = 1,
    limit = 10,
    currentUser: { id: string; role: string }
  ): Promise<{ offers: IOffer[]; pagination: any }> {
    const filter: Record<string, any> = {};

    // Standard users only view their own offers (sent or received)
    if (!['ADMIN', 'SUPER_ADMIN'].includes(currentUser.role)) {
      filter.$or = [{ buyer: currentUser.id }, { seller: currentUser.id }];
    } else {
      if (query.buyer) filter.buyer = query.buyer;
      if (query.seller) filter.seller = query.seller;
    }

    if (query.status) {
      filter.status = query.status;
    }
    if (query.product) {
      filter.product = query.product;
    }

    const skip = (page - 1) * limit;
    const offers = await this.repository.find(filter, skip, limit);
    const totalItems = await this.repository.countDocuments(filter);
    const pagination = getPaginationMetadata(totalItems, page, limit);

    return { offers, pagination };
  }
}
