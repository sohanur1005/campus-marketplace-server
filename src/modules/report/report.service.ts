import { Report } from './report.model.js';
import { IReport } from './report.interface.js';
import { User } from '../user/user.model.js';
import { Product } from '../product/product.model.js';
import { AuditLog } from '../audit/audit.model.js';
import { Notification } from '../notification/notification.model.js';
import { ActivityLog } from '../activity/activity.model.js';
import { AppError } from '../../utils/AppError.js';
import { getPaginationMetadata } from '../../utils/pagination.js';
import { ReportStatus, AdminActionType, StudentVerificationStatus } from '../../constants/enums.js';

export class ReportService {
  async createReport(reporterId: string, data: Partial<IReport>): Promise<IReport> {
    const { targetUser, targetProduct, reason, description } = data;

    if (!targetUser && !targetProduct) {
      throw new AppError('A report must specify a target user or product.', 400);
    }

    if (targetUser) {
      const userExists = await User.findById(targetUser);
      if (!userExists) throw new AppError('Target user not found.', 404);
      if (targetUser.toString() === reporterId) {
        throw new AppError('You cannot report yourself.', 400);
      }
    }

    if (targetProduct) {
      const productExists = await Product.findById(targetProduct);
      if (!productExists) throw new AppError('Target product not found.', 404);
      if (productExists.seller.toString() === reporterId) {
        throw new AppError('You cannot report your own product.', 400);
      }
    }

    const report = await Report.create({
      reporter: reporterId as any,
      targetUser: targetUser ? (targetUser as any) : undefined,
      targetProduct: targetProduct ? (targetProduct as any) : undefined,
      reason,
      description,
      status: ReportStatus.PENDING,
      adminAction: AdminActionType.NONE,
    });

    await ActivityLog.create({
      user: reporterId as any,
      action: 'REPORT_SUBMIT',
      details: `Filed report for target reason: ${reason}`,
    });

    return await report.populate('reporter targetUser targetProduct');
  }

  async resolveReport(
    id: string,
    adminId: string,
    action: keyof typeof AdminActionType,
    ipAddress?: string
  ): Promise<IReport> {
    const report = await Report.findById(id);
    if (!report) throw new AppError('Report not found.', 404);

    if (report.status !== ReportStatus.PENDING) {
      throw new AppError('This report has already been resolved or dismissed.', 400);
    }

    report.status = ReportStatus.RESOLVED;
    report.adminAction = action;
    await report.save();

    // Execute corresponding action
    if (action === AdminActionType.USER_BANNED && report.targetUser) {
      const user = await User.findById(report.targetUser);
      if (user) {
        user.isActive = false;
        user.studentVerificationStatus = StudentVerificationStatus.SUSPENDED;
        await user.save();

        await AuditLog.create({
          admin: adminId,
          action: 'USER_BAN_BY_REPORT',
          targetId: user._id.toString(),
          ipAddress,
          details: `Admin banned user ${user.email} following report ID: ${id}`,
        });
      }
    } else if (action === AdminActionType.PRODUCT_DELETED && report.targetProduct) {
      const product = await Product.findById(report.targetProduct);
      if (product) {
        await product.deleteOne();

        await AuditLog.create({
          admin: adminId,
          action: 'PRODUCT_DELETE_BY_REPORT',
          targetId: report.targetProduct.toString(),
          ipAddress,
          details: `Admin deleted product "${product.title}" following report ID: ${id}`,
        });
      }
    }

    // Log admin action
    await AuditLog.create({
      admin: adminId,
      action: 'REPORT_RESOLVE',
      targetId: id,
      ipAddress,
      details: `Resolved report with action: ${action}`,
    });

    return await report.populate('reporter targetUser targetProduct');
  }

  async dismissReport(id: string, adminId: string, ipAddress?: string): Promise<IReport> {
    const report = await Report.findById(id);
    if (!report) throw new AppError('Report not found.', 404);

    if (report.status !== ReportStatus.PENDING) {
      throw new AppError('This report has already been processed.', 400);
    }

    report.status = ReportStatus.DISMISSED;
    report.adminAction = AdminActionType.NONE;
    await report.save();

    await AuditLog.create({
      admin: adminId,
      action: 'REPORT_DISMISS',
      targetId: id,
      ipAddress,
      details: `Dismissed report ID: ${id}`,
    });

    return await report.populate('reporter targetUser targetProduct');
  }

  async getReportById(id: string): Promise<IReport> {
    const report = await Report.findById(id).populate('reporter targetUser targetProduct');
    if (!report) throw new AppError('Report not found.', 404);
    return report;
  }

  async getAllReports(
    query: Record<string, any>,
    page = 1,
    limit = 10
  ): Promise<{ reports: IReport[]; pagination: any }> {
    const filter: Record<string, any> = {};

    if (query.status) {
      filter.status = query.status;
    }
    if (query.targetType === 'user') {
      filter.targetUser = { $exists: true };
    } else if (query.targetType === 'product') {
      filter.targetProduct = { $exists: true };
    }

    const skip = (page - 1) * limit;
    const reports = await Report.find(filter)
      .populate('reporter targetUser targetProduct')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalItems = await Report.countDocuments(filter);
    const pagination = getPaginationMetadata(totalItems, page, limit);

    return { reports, pagination };
  }
}
