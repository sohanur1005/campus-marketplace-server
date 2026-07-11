import { Request, Response } from 'express';
import { PaymentService } from './payment.service.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { sendResponse } from '../../utils/sendResponse.js';
import { getPaginationOptions } from '../../utils/pagination.js';

export class PaymentController {
  private service = new PaymentService();

  createPayment = catchAsync(async (req: Request, res: Response) => {
    const payment = await this.service.createPayment(req.user!.id, req.body);
    sendResponse(res, 201, 'Mock payment processed successfully', payment);
  });

  getPaymentById = catchAsync(async (req: Request, res: Response) => {
    const payment = await this.service.getPaymentById(req.params.id);
    sendResponse(res, 200, 'Payment details fetched successfully', payment);
  });

  getAllPayments = catchAsync(async (req: Request, res: Response) => {
    const { page, limit } = getPaginationOptions(req.query);
    const { payments, pagination } = await this.service.getAllPayments(req.query, page, limit, req.user!);
    sendResponse(res, 200, 'Payments list fetched successfully', payments, pagination);
  });
}
