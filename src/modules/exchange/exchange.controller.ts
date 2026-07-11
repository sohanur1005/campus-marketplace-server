import { Request, Response } from 'express';
import { ExchangeService } from './exchange.service.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { sendResponse } from '../../utils/sendResponse.js';
import { getPaginationOptions } from '../../utils/pagination.js';

export class ExchangeController {
  private service = new ExchangeService();

  createExchangeRequest = catchAsync(async (req: Request, res: Response) => {
    const { targetProductId, requestingProductId, proposedItems } = req.body;
    const exchange = await this.service.createExchangeRequest(
      req.user!.id,
      targetProductId,
      requestingProductId,
      proposedItems
    );
    sendResponse(res, 201, 'Exchange request created successfully', exchange);
  });

  acceptExchange = catchAsync(async (req: Request, res: Response) => {
    const exchange = await this.service.acceptExchange(req.params.id, req.user!.id);
    sendResponse(res, 200, 'Exchange proposal accepted successfully', exchange);
  });

  rejectExchange = catchAsync(async (req: Request, res: Response) => {
    const exchange = await this.service.rejectExchange(req.params.id, req.user!.id);
    sendResponse(res, 200, 'Exchange proposal rejected successfully', exchange);
  });

  counterExchange = catchAsync(async (req: Request, res: Response) => {
    const { proposedItems } = req.body;
    const exchange = await this.service.counterExchange(req.params.id, req.user!.id, proposedItems);
    sendResponse(res, 200, 'Exchange proposal countered successfully', exchange);
  });

  completeExchange = catchAsync(async (req: Request, res: Response) => {
    const exchange = await this.service.completeExchange(req.params.id, req.user!.id);
    sendResponse(res, 200, 'Exchange completed successfully', exchange);
  });

  getExchangeById = catchAsync(async (req: Request, res: Response) => {
    const exchange = await this.service.getExchangeById(req.params.id);
    sendResponse(res, 200, 'Exchange details fetched successfully', exchange);
  });

  getAllExchanges = catchAsync(async (req: Request, res: Response) => {
    const { page, limit } = getPaginationOptions(req.query);
    const { exchanges, pagination } = await this.service.getAllExchanges(req.query, page, limit, req.user!);
    sendResponse(res, 200, 'Exchanges fetched successfully', exchanges, pagination);
  });
}
