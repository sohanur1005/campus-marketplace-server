import { Request, Response } from 'express';
import { ReportService } from './report.service.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { sendResponse } from '../../utils/sendResponse.js';
import { getPaginationOptions } from '../../utils/pagination.js';

export class ReportController {
  private service = new ReportService();

  createReport = catchAsync(async (req: Request, res: Response) => {
    const report = await this.service.createReport(req.user!.id, req.body);
    sendResponse(res, 201, 'Report filed successfully. Moderation will review shortly.', report);
  });

  resolveReport = catchAsync(async (req: Request, res: Response) => {
    const { action } = req.body;
    const report = await this.service.resolveReport(req.params.id, req.user!.id, action, req.ip);
    sendResponse(res, 200, `Report resolved with action: ${action}`, report);
  });

  dismissReport = catchAsync(async (req: Request, res: Response) => {
    const report = await this.service.dismissReport(req.params.id, req.user!.id, req.ip);
    sendResponse(res, 200, 'Report dismissed successfully', report);
  });

  getReportById = catchAsync(async (req: Request, res: Response) => {
    const report = await this.service.getReportById(req.params.id);
    sendResponse(res, 200, 'Report details fetched successfully', report);
  });

  getAllReports = catchAsync(async (req: Request, res: Response) => {
    const { page, limit } = getPaginationOptions(req.query);
    const { reports, pagination } = await this.service.getAllReports(req.query, page, limit);
    sendResponse(res, 200, 'Reports fetched successfully', reports, pagination);
  });
}
