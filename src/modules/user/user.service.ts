import { UserRepository } from './user.repository.js';
import { IUser } from './user.interface.js';
import { University } from '../university/university.model.js';
import { Department } from '../department/department.model.js';
import { AuditLog } from '../audit/audit.model.js';
import { Notification } from '../notification/notification.model.js';
import { AppError } from '../../utils/AppError.js';
import { getPaginationMetadata } from '../../utils/pagination.js';
import { StudentVerificationStatus } from '../../constants/enums.js';

export class UserService {
  private repository = new UserRepository();

  async getUserById(id: string): Promise<IUser> {
    const user = await this.repository.findById(id);
    if (!user) {
      throw new AppError('User not found.', 404);
    }
    return user;
  }

  async getAllUsers(
    query: Record<string, any>,
    page = 1,
    limit = 10
  ): Promise<{ users: IUser[]; pagination: any }> {
    const filter: Record<string, any> = {};

    if (query.role) {
      filter.role = query.role;
    }
    if (query.verificationStatus) {
      filter.studentVerificationStatus = query.verificationStatus;
    }
    if (query.universityId) {
      filter.university = query.universityId;
    }
    if (query.search) {
      filter.$or = [
        { name: { $regex: query.search, $options: 'i' } },
        { email: { $regex: query.search, $options: 'i' } },
        { studentId: { $regex: query.search, $options: 'i' } },
      ];
    }

    const skip = (page - 1) * limit;
    const users = await this.repository.find(filter, skip, limit);
    const totalItems = await this.repository.countDocuments(filter);
    const pagination = getPaginationMetadata(totalItems, page, limit);

    return { users, pagination };
  }

  async updateProfile(id: string, data: Partial<IUser>): Promise<IUser> {
    const allowedUpdates: Record<string, any> = {};

    if (data.name) allowedUpdates.name = data.name;
    if (data.bio !== undefined) allowedUpdates.bio = data.bio;
    if (data.phone !== undefined) allowedUpdates.phone = data.phone;
    if (data.profilePicture !== undefined) allowedUpdates.profilePicture = data.profilePicture;
    if (data.socialLinks) {
      allowedUpdates.socialLinks = {
        facebook: data.socialLinks.facebook || '',
        twitter: data.socialLinks.twitter || '',
        linkedin: data.socialLinks.linkedin || '',
        github: data.socialLinks.github || '',
      };
    }

    if (data.university) {
      const universityExists = await University.findById(data.university);
      if (!universityExists) throw new AppError('University not found.', 404);
      allowedUpdates.university = data.university;
    }

    if (data.department) {
      const departmentExists = await Department.findById(data.department);
      if (!departmentExists) throw new AppError('Department not found.', 404);
      allowedUpdates.department = data.department;
    }

    const updated = await this.repository.updateById(id, allowedUpdates);
    if (!updated) {
      throw new AppError('User not found.', 404);
    }
    return updated;
  }

  async updateVerificationStatus(
    id: string,
    status: 'APPROVED' | 'REJECTED' | 'SUSPENDED',
    adminId: string,
    ipAddress?: string
  ): Promise<IUser> {
    const user = await this.repository.findById(id);
    if (!user) {
      throw new AppError('User not found.', 404);
    }

    user.studentVerificationStatus = status;
    // Automatically switch role to SELLER/BUYER if approved, or keep STUDENT
    if (status === 'APPROVED') {
      user.isActive = true;
    } else if (status === 'SUSPENDED') {
      user.isActive = false; // Block access
    }
    await user.save();

    // Log admin audit action
    await AuditLog.create({
      admin: adminId,
      action: `USER_VERIFY_${status}`,
      targetId: id,
      ipAddress,
      details: `Admin changed verification status of user ${user.email} to ${status}`,
    });

    // Notify user
    await Notification.create({
      recipient: user._id as any,
      type: 'ADMIN',
      title: `Account Verification Status: ${status}`,
      message: `Your student verification request has been ${status.toLowerCase()} by administration.`,
    });

    return user;
  }

  async banUser(id: string, adminId: string, ipAddress?: string): Promise<IUser> {
    const user = await this.repository.findById(id);
    if (!user) {
      throw new AppError('User not found.', 404);
    }

    user.isActive = false;
    user.studentVerificationStatus = StudentVerificationStatus.SUSPENDED;
    await user.save();

    await AuditLog.create({
      admin: adminId,
      action: 'USER_BAN',
      targetId: id,
      ipAddress,
      details: `Admin banned user: ${user.email}`,
    });

    return user;
  }

  async deleteUser(id: string): Promise<void> {
    const deleted = await this.repository.deleteById(id);
    if (!deleted) {
      throw new AppError('User not found.', 404);
    }
  }
}
