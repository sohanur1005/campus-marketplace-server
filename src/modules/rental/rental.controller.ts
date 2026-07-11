import { Request, Response } from 'express';
import { RentalService } from './rental.service.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { sendResponse } from '../../utils/sendResponse.js';
import { getPaginationOptions } from '../../utils/pagination.js';

export class RentalController {
  private service = new RentalService();

  createRentalRequest = catchAsync(async (req: Request, res: Response) => {
    const { productId, rentalDuration, startDate } = req.body;
    const rental = await this.service.createRentalRequest(req.user!.id, productId, rentalDuration, startDate);
    sendResponse(res, 201, 'Rental request submitted successfully', rental);
  });

  approveRental = catchAsync(async (req: Request, res: Response) => {
    const rental = await this.service.approveRental(req.params.id, req.user!.id);
    sendResponse(res, 200, 'Rental request approved successfully', rental);
  });

  rejectRental = catchAsync(async (req: Request, res: Response) => {
    const rental = await this.service.rejectRental(req.params.id, req.user!.id);
    sendResponse(res, 200, 'Rental request rejected successfully', rental);
  });

  returnRental = catchAsync(async (req: Request, res: Response) => {
    const rental = await this.service.returnRental(req.params.id, req.user!.id);
    sendResponse(res, 200, 'Rental item returned successfully', rental);
  });

  getRentalById = catchAsync(async (req: Request, res: Response) => {
    const rental = await this.service.getRentalById(req.params.id);
    sendResponse(res, 200, 'Rental details fetched successfully', rental);
  });

  getAllRentals = catchAsync(async (req: Request, res: Response) => {
    const { page, limit } = getPaginationOptions(req.query);
    const { rentals, pagination } = await this.service.getAllRentals(req.query, page, limit, req.user!);
    sendResponse(res, 200, 'Rentals fetched successfully', rentals, pagination);
  });
}
