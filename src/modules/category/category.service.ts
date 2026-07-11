import { CategoryRepository } from './category.repository.js';
import { ICategory } from './category.interface.js';
import { AppError } from '../../utils/AppError.js';
import { getPaginationMetadata } from '../../utils/pagination.js';

export class CategoryService {
  private repository = new CategoryRepository();

  async createCategory(data: Partial<ICategory>): Promise<ICategory> {
    const existing = await this.repository.findOne({ name: data.name });
    if (existing) {
      throw new AppError('A category with this name already exists.', 400);
    }
    return await this.repository.create(data);
  }

  async getCategoryById(id: string): Promise<ICategory> {
    const category = await this.repository.findById(id);
    if (!category) {
      throw new AppError('Category not found.', 404);
    }
    return category;
  }

  async getAllCategories(
    query: Record<string, any>,
    page = 1,
    limit = 10
  ): Promise<{ categories: ICategory[]; pagination: any }> {
    const filter: Record<string, any> = {};

    if (query.status) {
      filter.status = query.status;
    }
    if (query.search) {
      filter.name = { $regex: query.search, $options: 'i' };
    }

    const skip = (page - 1) * limit;
    const categories = await this.repository.find(filter, skip, limit);
    const totalItems = await this.repository.countDocuments(filter);
    const pagination = getPaginationMetadata(totalItems, page, limit);

    return { categories, pagination };
  }

  async updateCategory(id: string, data: Partial<ICategory>): Promise<ICategory> {
    if (data.name) {
      const existing = await this.repository.findOne({ name: data.name, _id: { $ne: id } });
      if (existing) {
        throw new AppError('Another category with this name already exists.', 400);
      }
    }
    const updated = await this.repository.updateById(id, data);
    if (!updated) {
      throw new AppError('Category not found.', 404);
    }
    return updated;
  }

  async deleteCategory(id: string): Promise<void> {
    const deleted = await this.repository.deleteById(id);
    if (!deleted) {
      throw new AppError('Category not found.', 404);
    }
  }
}
