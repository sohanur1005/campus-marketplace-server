import { Request, Response } from 'express';
import { DepartmentService } from './department.service.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { sendResponse } from '../../utils/sendResponse.js';
import { getPaginationOptions } from '../../utils/pagination.js';

export class DepartmentController {
  private service = new DepartmentService();

  createDepartment = catchAsync(async (req: Request, res: Response) => {
    const department = await this.service.createDepartment(req.body);
    sendResponse(res, 201, 'Department created successfully', department);
  });

  getDepartmentById = catchAsync(async (req: Request, res: Response) => {
    const department = await this.service.getDepartmentById(req.params.id);
    sendResponse(res, 200, 'Department fetched successfully', department);
  });

  getAllDepartments = catchAsync(async (req: Request, res: Response) => {
    const { page, limit } = getPaginationOptions(req.query);
    const { departments, pagination } = await this.service.getAllDepartments(req.query, page, limit);
    sendResponse(res, 200, 'Departments fetched successfully', departments, pagination);
  });

  updateDepartment = catchAsync(async (req: Request, res: Response) => {
    const department = await this.service.updateDepartment(req.params.id, req.body);
    sendResponse(res, 200, 'Department updated successfully', department);
  });

  deleteDepartment = catchAsync(async (req: Request, res: Response) => {
    await this.service.deleteDepartment(req.params.id);
    sendResponse(res, 200, 'Department deleted successfully');
  });
}
