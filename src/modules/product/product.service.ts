import { ProductRepository } from './product.repository.js';
import { IProduct } from './product.interface.js';
import { Category } from '../category/category.model.js';
import { University } from '../university/university.model.js';
import { User } from '../user/user.model.js';
import { ActivityLog } from '../activity/activity.model.js';
import { AuditLog } from '../audit/audit.model.js';
import { RecentlyViewedService } from '../recently-viewed/recently-viewed.service.js';
import { AppError } from '../../utils/AppError.js';
import { getPaginationMetadata } from '../../utils/pagination.js';
import { ProductStatus } from '../../constants/enums.js';

export class ProductService {
  private repository = new ProductRepository();

  async createProduct(data: Partial<IProduct>, sellerId: string): Promise<IProduct> {
    // Validate Category
    const categoryExists = await Category.findById(data.category);
    if (!categoryExists) throw new AppError('Category not found.', 404);

    // Validate University
    const universityExists = await University.findById(data.university);
    if (!universityExists) throw new AppError('University not found.', 404);

    const product = await this.repository.create({
      ...data,
      seller: sellerId as any,
      status: ProductStatus.PENDING, // Always starts as PENDING for admin review
    });

    await ActivityLog.create({
      user: sellerId as any,
      action: 'PRODUCT_CREATE',
      details: `Listed product: ${product.title}`,
    });

    return product;
  }

  async getProductById(id: string, requesterId?: string): Promise<IProduct> {
    const product = await this.repository.findById(id);
    if (!product) throw new AppError('Product not found.', 404);

    // Increment views
    await this.repository.incrementViews(id);

    // Log view activity
    if (requesterId) {
      await ActivityLog.create({
        user: requesterId as any,
        action: 'PRODUCT_VIEW',
        details: `Viewed product ID: ${id}`,
      });

      // Save to recently viewed
      const recentlyViewedService = new RecentlyViewedService();
      await recentlyViewedService.saveRecentlyViewed(requesterId, id).catch(() => {});
    }

    return product;
  }

  async getAllProducts(
    query: Record<string, any>,
    page = 1,
    limit = 10,
    currentUser?: { id: string; role: string }
  ): Promise<{ products: IProduct[]; pagination: any }> {
    const filter: Record<string, any> = {};

    // For general users, only show APPROVED products. Admins can view draft/pending.
    if (currentUser && ['ADMIN', 'SUPER_ADMIN'].includes(currentUser.role)) {
      if (query.status) {
        filter.status = query.status;
      }
    } else {
      filter.status = ProductStatus.APPROVED;
    }

    if (query.availability) {
      filter.availability = query.availability;
    } else if (!filter.availability) {
      // By default show available products
      filter.availability = 'AVAILABLE';
    }

    if (query.category) {
      filter.category = query.category;
    }

    if (query.university) {
      filter.university = query.university;
    }

    if (query.campus) {
      filter.campus = { $regex: query.campus, $options: 'i' };
    }

    if (query.productType) {
      filter.productType = query.productType;
    }

    if (query.condition) {
      filter.condition = query.condition;
    }

    if (query.seller) {
      filter.seller = query.seller;
    }

    // Handle price range filters
    if (query.priceMin !== undefined || query.priceMax !== undefined) {
      filter.price = {};
      if (query.priceMin !== undefined) {
        filter.price.$gte = Number(query.priceMin);
      }
      if (query.priceMax !== undefined) {
        filter.price.$lte = Number(query.priceMax);
      }
    }

    // Filter by seller's department
    if (query.department) {
      const sellersInDept = await User.find({ department: query.department }).select('_id');
      const sellerIds = sellersInDept.map((s) => s._id);
      filter.seller = { $in: sellerIds };
    }

    // Text search or regex title search
    if (query.search) {
      filter.$text = { $search: query.search };
    }

    // Sorting
    let sort: Record<string, any> = { createdAt: -1 };
    if (query.sortBy) {
      const direction = query.sortOrder === 'asc' ? 1 : -1;
      sort = { [query.sortBy]: direction };
    }

    const skip = (page - 1) * limit;
    const products = await this.repository.find(filter, skip, limit, sort);
    const totalItems = await this.repository.countDocuments(filter);
    const pagination = getPaginationMetadata(totalItems, page, limit);

    return { products, pagination };
  }

  async updateProduct(
    id: string,
    data: Partial<IProduct>,
    userId: string,
    userRole: string,
    ipAddress?: string
  ): Promise<IProduct> {
    const product = await this.repository.findById(id);
    if (!product) throw new AppError('Product not found.', 404);

    const isSeller = product.seller._id.toString() === userId;
    const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(userRole);

    if (!isSeller && !isAdmin) {
      throw new AppError('You are not authorized to update this listing.', 403);
    }

    // Keep state management clean. If seller updates it, status goes back to PENDING for admin review.
    const updateData: Partial<IProduct> = { ...data };
    if (isSeller && !isAdmin) {
      updateData.status = ProductStatus.PENDING;
    }

    // Admins reviewing products
    if (isAdmin && data.status && data.status !== product.status) {
      await AuditLog.create({
        admin: userId,
        action: `PRODUCT_STATUS_${data.status}`,
        targetId: id,
        ipAddress,
        details: `Changed product status of ${product.title} to ${data.status}`,
      });
    }

    const updated = await this.repository.updateById(id, updateData);
    if (!updated) throw new AppError('Product not found.', 404);

    return updated;
  }

  async deleteProduct(id: string, userId: string, userRole: string, ipAddress?: string): Promise<void> {
    const product = await this.repository.findById(id);
    if (!product) throw new AppError('Product not found.', 404);

    const isSeller = product.seller._id.toString() === userId;
    const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(userRole);

    if (!isSeller && !isAdmin) {
      throw new AppError('You are not authorized to delete this listing.', 403);
    }

    await this.repository.deleteById(id);

    if (isAdmin) {
      await AuditLog.create({
        admin: userId,
        action: 'PRODUCT_DELETE',
        targetId: id,
        ipAddress,
        details: `Admin deleted product: ${product.title} (Seller ID: ${product.seller.toString()})`,
      });
    }
  }
}
