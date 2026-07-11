import { Request, Response } from 'express';
import { UniversityService } from './university.service.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { sendResponse } from '../../utils/sendResponse.js';
import { getPaginationOptions } from '../../utils/pagination.js';

export class UniversityController {
  private service = new UniversityService();

  createUniversity = catchAsync(async (req: Request, res: Response) => {
    const university = await this.service.createUniversity(req.body);
    sendResponse(res, 201, 'University created successfully', university);
  });

  getUniversityById = catchAsync(async (req: Request, res: Response) => {
    const university = await this.service.getUniversityById(req.params.id);
    sendResponse(res, 200, 'University fetched successfully', university);
  });

  getAllUniversities = catchAsync(async (req: Request, res: Response) => {
    const { page, limit } = getPaginationOptions(req.query);
    const { universities, pagination } = await this.service.getAllUniversities(req.query, page, limit);
    sendResponse(res, 200, 'Universities fetched successfully', universities, pagination);
  });

  updateUniversity = catchAsync(async (req: Request, res: Response) => {
    const university = await this.service.updateUniversity(req.params.id, req.body);
    sendResponse(res, 200, 'University updated successfully', university);
  });

  deleteUniversity = catchAsync(async (req: Request, res: Response) => {
    await this.service.deleteUniversity(req.params.id);
    sendResponse(res, 200, 'University deleted successfully');
  });
}
