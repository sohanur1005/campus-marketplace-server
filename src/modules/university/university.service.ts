import { UniversityRepository } from './university.repository.js';
import { IUniversity } from './university.interface.js';
import { AppError } from '../../utils/AppError.js';
import { getPaginationMetadata } from '../../utils/pagination.js';

export class UniversityService {
  private repository = new UniversityRepository();

  async createUniversity(data: Partial<IUniversity>): Promise<IUniversity> {
    const existing = await this.repository.findOne({ name: data.name });
    if (existing) {
      throw new AppError('A university with this name already exists.', 400);
    }
    return await this.repository.create(data);
  }

  async getUniversityById(id: string): Promise<IUniversity> {
    const university = await this.repository.findById(id);
    if (!university) {
      throw new AppError('University not found.', 404);
    }
    return university;
  }

  async getAllUniversities(
    query: Record<string, any>,
    page = 1,
    limit = 10
  ): Promise<{ universities: IUniversity[]; pagination: any }> {
    const filter: Record<string, any> = {};

    if (query.status) {
      filter.status = query.status;
    }
    if (query.search) {
      filter.name = { $regex: query.search, $options: 'i' };
    }

    const skip = (page - 1) * limit;
    const universities = await this.repository.find(filter, skip, limit);
    const totalItems = await this.repository.countDocuments(filter);
    const pagination = getPaginationMetadata(totalItems, page, limit);

    return { universities, pagination };
  }

  async updateUniversity(id: string, data: Partial<IUniversity>): Promise<IUniversity> {
    // Check name duplication
    if (data.name) {
      const existing = await this.repository.findOne({ name: data.name, _id: { $ne: id } });
      if (existing) {
        throw new AppError('Another university with this name already exists.', 400);
      }
    }
    const updated = await this.repository.updateById(id, data);
    if (!updated) {
      throw new AppError('University not found.', 404);
    }
    return updated;
  }

  async deleteUniversity(id: string): Promise<void> {
    const deleted = await this.repository.deleteById(id);
    if (!deleted) {
      throw new AppError('University not found.', 404);
    }
  }
}
