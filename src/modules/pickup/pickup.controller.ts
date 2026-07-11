import { Request, Response } from 'express';
import { PickupService } from './pickup.service.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { sendResponse } from '../../utils/sendResponse.js';
import { getPaginationOptions } from '../../utils/pagination.js';

export class PickupController {
  private service = new PickupService();

  createPickupSchedule = catchAsync(async (req: Request, res: Response) => {
    const schedule = await this.service.createPickupSchedule(req.user!.id, req.body);
    sendResponse(res, 201, 'Pickup scheduled successfully', schedule);
  });

  updatePickupSchedule = catchAsync(async (req: Request, res: Response) => {
    const schedule = await this.service.updatePickupSchedule(req.params.id, req.user!.id, req.body);
    sendResponse(res, 200, 'Pickup schedule updated successfully', schedule);
  });

  getPickupScheduleById = catchAsync(async (req: Request, res: Response) => {
    const schedule = await this.service.getPickupScheduleById(req.params.id);
    sendResponse(res, 200, 'Pickup details fetched successfully', schedule);
  });

  getAllPickupSchedules = catchAsync(async (req: Request, res: Response) => {
    const { page, limit } = getPaginationOptions(req.query);
    const { schedules, pagination } = await this.service.getAllPickupSchedules(req.query, page, limit, req.user!);
    sendResponse(res, 200, 'Pickup schedules fetched successfully', schedules, pagination);
  });
}
