import { Request, Response } from 'express';
import { ProductService } from './product.service.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { sendResponse } from '../../utils/sendResponse.js';
import { getPaginationOptions } from '../../utils/pagination.js';

export class ProductController {
  private service = new ProductService();

  createProduct = catchAsync(async (req: Request, res: Response) => {
    const images: string[] = [];

    // Parse uploaded files
    if (req.files) {
      const files = req.files as Express.Multer.File[];
      files.forEach((file) => {
        images.push(`/uploads/${file.filename}`);
      });
    }

    const productData = {
      ...req.body,
      images: images.length > 0 ? images : req.body.images,
    };

    const product = await this.service.createProduct(productData, req.user!.id);
    sendResponse(res, 201, 'Product listed successfully. Awaiting admin approval.', product);
  });

  getProductById = catchAsync(async (req: Request, res: Response) => {
    const product = await this.service.getProductById(req.params.id, req.user?.id);
    sendResponse(res, 200, 'Product details fetched successfully', product);
  });

  getAllProducts = catchAsync(async (req: Request, res: Response) => {
    const { page, limit } = getPaginationOptions(req.query);
    const { products, pagination } = await this.service.getAllProducts(req.query, page, limit, req.user);
    sendResponse(res, 200, 'Products fetched successfully', products, pagination);
  });

  updateProduct = catchAsync(async (req: Request, res: Response) => {
    const images: string[] = [];

    if (req.files) {
      const files = req.files as Express.Multer.File[];
      files.forEach((file) => {
        images.push(`/uploads/${file.filename}`);
      });
    }

    const updateData = {
      ...req.body,
    };

    if (images.length > 0) {
      updateData.images = images;
    }

    const product = await this.service.updateProduct(
      req.params.id,
      updateData,
      req.user!.id,
      req.user!.role,
      req.ip
    );

    sendResponse(res, 200, 'Product updated successfully', product);
  });

  deleteProduct = catchAsync(async (req: Request, res: Response) => {
    await this.service.deleteProduct(req.params.id, req.user!.id, req.user!.role, req.ip);
    sendResponse(res, 200, 'Product listing deleted successfully');
  });
}
