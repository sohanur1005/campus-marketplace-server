import { Request, Response } from 'express';
import { OrderService } from './order.service.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { sendResponse } from '../../utils/sendResponse.js';
import { getPaginationOptions } from '../../utils/pagination.js';

export class OrderController {
  private service = new OrderService();

  createOrder = catchAsync(async (req: Request, res: Response) => {
    const { productId, offerId } = req.body;
    const order = await this.service.createOrder(req.user!.id, productId, offerId);
    sendResponse(res, 201, 'Order created successfully', order);
  });

  cancelOrder = catchAsync(async (req: Request, res: Response) => {
    const order = await this.service.cancelOrder(req.params.id, req.user!.id, req.user!.role);
    sendResponse(res, 200, 'Order cancelled successfully', order);
  });

  completeOrder = catchAsync(async (req: Request, res: Response) => {
    const order = await this.service.completeOrder(req.params.id, req.user!.id);
    sendResponse(res, 200, 'Order completed successfully', order);
  });

  getOrderById = catchAsync(async (req: Request, res: Response) => {
    const order = await this.service.getOrderById(req.params.id);
    sendResponse(res, 200, 'Order details fetched successfully', order);
  });

  getAllOrders = catchAsync(async (req: Request, res: Response) => {
    const { page, limit } = getPaginationOptions(req.query);
    const { orders, pagination } = await this.service.getAllOrders(req.query, page, limit, req.user!);
    sendResponse(res, 200, 'Orders fetched successfully', orders, pagination);
  });
}
