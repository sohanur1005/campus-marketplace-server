import { Request, Response } from 'express';
import { CategoryService } from './category.service.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { sendResponse } from '../../utils/sendResponse.js';
import { getPaginationOptions } from '../../utils/pagination.js';

export class CategoryController {
  private service = new CategoryService();

  createCategory = catchAsync(async (req: Request, res: Response) => {
    const category = await this.service.createCategory(req.body);
    sendResponse(res, 201, 'Category created successfully', category);
  });

  getCategoryById = catchAsync(async (req: Request, res: Response) => {
    const category = await this.service.getCategoryById(req.params.id);
    sendResponse(res, 200, 'Category fetched successfully', category);
  });

  getAllCategories = catchAsync(async (req: Request, res: Response) => {
    const { page, limit } = getPaginationOptions(req.query);
    const { categories, pagination } = await this.service.getAllCategories(req.query, page, limit);
    sendResponse(res, 200, 'Categories fetched successfully', categories, pagination);
  });

  updateCategory = catchAsync(async (req: Request, res: Response) => {
    const category = await this.service.updateCategory(req.params.id, req.body);
    sendResponse(res, 200, 'Category updated successfully', category);
  });

  deleteCategory = catchAsync(async (req: Request, res: Response) => {
    await this.service.deleteCategory(req.params.id);
    sendResponse(res, 200, 'Category deleted successfully');
  });
}
