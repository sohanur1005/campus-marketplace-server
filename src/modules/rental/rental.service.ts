import { RentalRepository } from './rental.repository.js';
import { IRental } from './rental.interface.js';
import { Product } from '../product/product.model.js';
import { User } from '../user/user.model.js';
import { Payment } from '../payment/payment.model.js';
import { Notification } from '../notification/notification.model.js';
import { ActivityLog } from '../activity/activity.model.js';
import { AppError } from '../../utils/AppError.js';
import { getPaginationMetadata } from '../../utils/pagination.js';
import { RentalStatus, PaymentStatus } from '../../constants/enums.js';

export class RentalService {
  private repository = new RentalRepository();

  async createRentalRequest(
    renterId: string,
    productId: string,
    rentalDuration: number,
    startDateStr: string
  ): Promise<IRental> {
    const product = await Product.findById(productId);
    if (!product) throw new AppError('Product not found.', 404);

    if (product.status !== 'APPROVED') {
      throw new AppError('Product is not approved for rental.', 400);
    }

    if (product.availability !== 'AVAILABLE') {
      throw new AppError('Product is not available for rental.', 400);
    }

    if (product.productType !== 'RENT') {
      throw new AppError('This product is not listed for rent.', 400);
    }

    if (product.seller.toString() === renterId) {
      throw new AppError('You cannot rent your own product.', 400);
    }

    const startDate = new Date(startDateStr);
    if (isNaN(startDate.getTime())) {
      throw new AppError('Invalid start date.', 400);
    }

    const endDate = new Date(startDate.getTime());
    endDate.setDate(endDate.getDate() + rentalDuration);

    const pricePerDay = product.rentalPrice || 0;
    const rentalPriceTotal = pricePerDay * rentalDuration;
    // Standard mock deposit: 20% of original product purchase value
    const rentalDeposit = Math.round(product.price * 0.2);

    const rental = await this.repository.create({
      product: productId as any,
      renter: renterId as any,
      owner: product.seller,
      rentalDuration,
      rentalDeposit,
      rentalPriceTotal,
      startDate,
      endDate,
      status: RentalStatus.REQUESTED,
    });

    // Notify owner
    await Notification.create({
      recipient: product.seller,
      sender: renterId as any,
      type: 'RENTAL',
      title: 'Rental Request Received',
      message: `A student requested to rent "${product.title}" for ${rentalDuration} days.`,
      targetId: rental._id.toString(),
    });

    await ActivityLog.create({
      user: renterId as any,
      action: 'RENTAL_REQUEST',
      details: `Requested rental for product: ${product.title} (${rentalDuration} days)`,
    });

    return rental;
  }

  async approveRental(rentalId: string, userId: string): Promise<IRental> {
    const rental = await this.repository.findById(rentalId);
    if (!rental) throw new AppError('Rental request not found.', 404);

    if (rental.owner._id.toString() !== userId) {
      throw new AppError('You are not authorized to approve this rental.', 403);
    }

    if (rental.status !== RentalStatus.REQUESTED) {
      throw new AppError(`Cannot approve rental with status: ${rental.status}`, 400);
    }

    // Set rental as ACTIVE
    rental.status = RentalStatus.ACTIVE;
    await rental.save();

    // Lock product status to RENTED
    const product = await Product.findById(rental.product._id);
    if (product) {
      product.availability = 'RENTED';
      await product.save();
    }

    // Generate mock billing invoice for total + deposit
    const invoiceNumber = `INV-RENT-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    await Payment.create({
      referenceId: rental._id,
      referenceType: 'Rental',
      payer: rental.renter._id,
      receiver: rental.owner._id,
      amount: rental.rentalPriceTotal + rental.rentalDeposit,
      invoiceNumber,
      paymentMethod: 'MOCK_CARD',
      status: PaymentStatus.SUCCESS, // Instantly mark success for mock demo
    });

    // Notify renter
    await Notification.create({
      recipient: rental.renter._id as any,
      sender: userId as any,
      type: 'RENTAL',
      title: 'Rental Request Approved!',
      message: `Your rental request for "${(rental.product as any).title}" has been approved.`,
      targetId: rental._id.toString(),
    });

    await ActivityLog.create({
      user: userId as any,
      action: 'RENTAL_APPROVE',
      details: `Approved rental request ID: ${rentalId}`,
    });

    return rental;
  }

  async rejectRental(rentalId: string, userId: string): Promise<IRental> {
    const rental = await this.repository.findById(rentalId);
    if (!rental) throw new AppError('Rental request not found.', 404);

    if (rental.owner._id.toString() !== userId) {
      throw new AppError('You are not authorized to reject this rental.', 403);
    }

    if (rental.status !== RentalStatus.REQUESTED) {
      throw new AppError(`Cannot reject rental with status: ${rental.status}`, 400);
    }

    rental.status = RentalStatus.REJECTED;
    await rental.save();

    // Notify renter
    await Notification.create({
      recipient: rental.renter._id as any,
      sender: userId as any,
      type: 'RENTAL',
      title: 'Rental Request Rejected',
      message: `Your rental request for "${(rental.product as any).title}" was declined.`,
      targetId: rental._id.toString(),
    });

    return rental;
  }

  async returnRental(rentalId: string, userId: string): Promise<IRental> {
    const rental = await this.repository.findById(rentalId);
    if (!rental) throw new AppError('Rental not found.', 404);

    const isRenter = rental.renter._id.toString() === userId;
    const isOwner = rental.owner._id.toString() === userId;

    if (!isRenter && !isOwner) {
      throw new AppError('You are not authorized to process this return.', 403);
    }

    if (rental.status !== RentalStatus.ACTIVE && rental.status !== RentalStatus.OVERDUE) {
      throw new AppError(`Cannot return a rental with status: ${rental.status}`, 400);
    }

    rental.status = RentalStatus.RETURNED;
    await rental.save();

    // Release product availability
    const product = await Product.findById(rental.product._id);
    if (product) {
      product.availability = 'AVAILABLE';
      await product.save();
    }

    // Increment transaction metrics
    await User.findByIdAndUpdate(rental.renter._id, { $inc: { 'transactionSummary.totalRentals': 1 } });
    await User.findByIdAndUpdate(rental.owner._id, { $inc: { 'transactionSummary.totalRentals': 1 } });

    // Notify counterpart
    const recipient = isRenter ? rental.owner._id : rental.renter._id;
    await Notification.create({
      recipient: recipient as any,
      sender: userId as any,
      type: 'RENTAL',
      title: 'Rental Item Returned',
      message: `The rented product "${(rental.product as any).title}" has been returned.`,
      targetId: rental._id.toString(),
    });

    await ActivityLog.create({
      user: userId as any,
      action: 'RENTAL_RETURN',
      details: `Returned rented item for ID: ${rentalId}`,
    });

    return rental;
  }

  async getRentalById(id: string): Promise<IRental> {
    const rental = await this.repository.findById(id);
    if (!rental) throw new AppError('Rental not found.', 404);
    return rental;
  }

  async getAllRentals(
    query: Record<string, any>,
    page = 1,
    limit = 10,
    currentUser: { id: string; role: string }
  ): Promise<{ rentals: IRental[]; pagination: any }> {
    const filter: Record<string, any> = {};

    if (!['ADMIN', 'SUPER_ADMIN'].includes(currentUser.role)) {
      filter.$or = [{ renter: currentUser.id }, { owner: currentUser.id }];
    } else {
      if (query.renter) filter.renter = query.renter;
      if (query.owner) filter.owner = query.owner;
    }

    if (query.status) {
      filter.status = query.status;
    }
    if (query.product) {
      filter.product = query.product;
    }

    const skip = (page - 1) * limit;
    const rentals = await this.repository.find(filter, skip, limit);
    const totalItems = await this.repository.countDocuments(filter);
    const pagination = getPaginationMetadata(totalItems, page, limit);

    return { rentals, pagination };
  }
}
