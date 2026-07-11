import { DepartmentRepository } from './department.repository.js';
import { IDepartment } from './department.interface.js';
import { University } from '../university/university.model.js';
import { AppError } from '../../utils/AppError.js';
import { getPaginationMetadata } from '../../utils/pagination.js';

export class DepartmentService {
  private repository = new DepartmentRepository();

  async createDepartment(data: Partial<IDepartment>): Promise<IDepartment> {
    // Verify university exists
    const universityExists = await University.findById(data.university);
    if (!universityExists) {
      throw new AppError('The referenced university does not exist.', 404);
    }

    // Verify duplicate name under same university
    const duplicate = await this.repository.findOne({
      university: data.university,
      $or: [{ name: data.name }, { shortCode: data.shortCode?.toUpperCase() }],
    });

    if (duplicate) {
      throw new AppError('A department with this name or code already exists in the university.', 400);
    }

    return await this.repository.create({
      ...data,
      shortCode: data.shortCode?.toUpperCase(),
    });
  }

  async getDepartmentById(id: string): Promise<IDepartment> {
    const dept = await this.repository.findById(id);
    if (!dept) {
      throw new AppError('Department not found.', 404);
    }
    return dept;
  }

  async getAllDepartments(
    query: Record<string, any>,
    page = 1,
    limit = 10
  ): Promise<{ departments: IDepartment[]; pagination: any }> {
    const filter: Record<string, any> = {};

    if (query.universityId) {
      filter.university = query.universityId;
    }
    if (query.status) {
      filter.status = query.status;
    }
    if (query.search) {
      filter.$or = [
        { name: { $regex: query.search, $options: 'i' } },
        { shortCode: { $regex: query.search, $options: 'i' } },
      ];
    }

    const skip = (page - 1) * limit;
    const departments = await this.repository.find(filter, skip, limit);
    const totalItems = await this.repository.countDocuments(filter);
    const pagination = getPaginationMetadata(totalItems, page, limit);

    return { departments, pagination };
  }

  async updateDepartment(id: string, data: Partial<IDepartment>): Promise<IDepartment> {
    const current = await this.repository.findById(id);
    if (!current) {
      throw new AppError('Department not found.', 404);
    }

    const universityId = data.university || current.university._id;

    if (data.name || data.shortCode) {
      const nameToCheck = data.name || current.name;
      const codeToCheck = (data.shortCode || current.shortCode).toUpperCase();

      const duplicate = await this.repository.findOne({
        _id: { $ne: id },
        university: universityId,
        $or: [{ name: nameToCheck }, { shortCode: codeToCheck }],
      });

      if (duplicate) {
        throw new AppError('Another department with this name or code already exists in the university.', 400);
      }
    }

    if (data.shortCode) {
      data.shortCode = data.shortCode.toUpperCase();
    }

    const updated = await this.repository.updateById(id, data);
    if (!updated) {
      throw new AppError('Department not found.', 404);
    }
    return updated;
  }

  async deleteDepartment(id: string): Promise<void> {
    const deleted = await this.repository.deleteById(id);
    if (!deleted) {
      throw new AppError('Department not found.', 404);
    }
  }
}
