import { Request, Response } from 'express';
import { OfferService } from './offer.service.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { sendResponse } from '../../utils/sendResponse.js';
import { getPaginationOptions } from '../../utils/pagination.js';

export class OfferController {
  private service = new OfferService();

  createOffer = catchAsync(async (req: Request, res: Response) => {
    const { productId, offerPrice } = req.body;
    const offer = await this.service.createOffer(req.user!.id, productId, offerPrice);
    sendResponse(res, 201, 'Offer submitted successfully', offer);
  });

  acceptOffer = catchAsync(async (req: Request, res: Response) => {
    const offer = await this.service.acceptOffer(req.params.id, req.user!.id);
    sendResponse(res, 200, 'Offer accepted successfully', offer);
  });

  rejectOffer = catchAsync(async (req: Request, res: Response) => {
    const offer = await this.service.rejectOffer(req.params.id, req.user!.id);
    sendResponse(res, 200, 'Offer rejected successfully', offer);
  });

  counterOffer = catchAsync(async (req: Request, res: Response) => {
    const { counterPrice } = req.body;
    const offer = await this.service.counterOffer(req.params.id, req.user!.id, counterPrice);
    sendResponse(res, 200, 'Counter offer proposed successfully', offer);
  });

  cancelOffer = catchAsync(async (req: Request, res: Response) => {
    const offer = await this.service.cancelOffer(req.params.id, req.user!.id);
    sendResponse(res, 200, 'Offer cancelled successfully', offer);
  });

  getOfferById = catchAsync(async (req: Request, res: Response) => {
    const offer = await this.service.getOfferById(req.params.id);
    sendResponse(res, 200, 'Offer details fetched successfully', offer);
  });

  getAllOffers = catchAsync(async (req: Request, res: Response) => {
    const { page, limit } = getPaginationOptions(req.query);
    const { offers, pagination } = await this.service.getAllOffers(req.query, page, limit, req.user!);
    sendResponse(res, 200, 'Offers fetched successfully', offers, pagination);
  });
}
