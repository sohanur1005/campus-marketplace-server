import { Request, Response } from 'express';
import { User } from '../user/user.model.js';
import { Product } from '../product/product.model.js';
import { Order } from '../order/order.model.js';
import { Rental } from '../rental/rental.model.js';
import { Exchange } from '../exchange/exchange.model.js';
import { Report } from '../report/report.model.js';
import { AuditLog } from '../audit/audit.model.js';
import { ActivityLog } from '../activity/activity.model.js';
import { Category } from '../category/category.model.js';
import { University } from '../university/university.model.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { sendResponse } from '../../utils/sendResponse.js';
import { getPaginationOptions, getPaginationMetadata } from '../../utils/pagination.js';

export class AdminController {
  getDashboardStats = catchAsync(async (req: Request, res: Response) => {
    // 1. General counts
    const totalUsers = await User.countDocuments();
    const verifiedUsers = await User.countDocuments({ studentVerificationStatus: 'APPROVED' });
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();
    const totalRentals = await Rental.countDocuments();
    const totalExchanges = await Exchange.countDocuments();
    const totalReports = await Report.countDocuments();

    // 2. Revenue calculation (Completed Orders + Completed/Active Rentals)
    const orderRev = await Order.aggregate([
      { $match: { orderStatus: 'COMPLETED' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);
    const rentalRev = await Rental.aggregate([
      { $match: { status: { $in: ['ACTIVE', 'RETURNED'] } } },
      { $group: { _id: null, total: { $sum: '$rentalPriceTotal' } } },
    ]);

    const revenue = (orderRev[0]?.total || 0) + (rentalRev[0]?.total || 0);

    // 3. Top Categories (Products per Category)
    const topCategories = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'categoryDetails',
        },
      },
      { $unwind: '$categoryDetails' },
      {
        $project: {
          name: '$categoryDetails.name',
          count: 1,
        },
      },
    ]);

    // 4. Top Universities (Users per University)
    const topUniversities = await User.aggregate([
      {
        $group: {
          _id: '$university',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'universities',
          localField: '_id',
          foreignField: '_id',
          as: 'univDetails',
        },
      },
      { $unwind: '$univDetails' },
      {
        $project: {
          name: '$univDetails.name',
          count: 1,
        },
      },
    ]);

    // 5. Most Active Sellers (Products listed per seller)
    const activeSellers = await Product.aggregate([
      {
        $group: {
          _id: '$seller',
          listingsCount: { $sum: 1 },
        },
      },
      { $sort: { listingsCount: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'sellerDetails',
        },
      },
      { $unwind: '$sellerDetails' },
      {
        $project: {
          name: '$sellerDetails.name',
          email: '$sellerDetails.email',
          listingsCount: 1,
        },
      },
    ]);

    // 6. Most Viewed Products
    const mostViewedProducts = await Product.find({ status: 'APPROVED' })
      .select('title views price availability productType')
      .sort({ views: -1 })
      .limit(5);

    sendResponse(res, 200, 'Dashboard statistics fetched successfully', {
      statistics: {
        totalUsers,
        verifiedUsers,
        totalProducts,
        totalOrders,
        totalRentals,
        totalExchanges,
        totalReports,
        revenue,
      },
      topCategories,
      topUniversities,
      activeSellers,
      mostViewedProducts,
    });
  });

  getAuditLogs = catchAsync(async (req: Request, res: Response) => {
    const { page, limit } = getPaginationOptions(req.query);
    const skip = (page - 1) * limit;

    const filter: Record<string, any> = {};
    if (req.query.action) {
      filter.action = req.query.action;
    }

    const logs = await AuditLog.find(filter)
      .populate({ path: 'admin', select: 'name email role' })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalItems = await AuditLog.countDocuments(filter);
    const pagination = getPaginationMetadata(totalItems, page, limit);

    sendResponse(res, 200, 'Audit logs fetched successfully', logs, pagination);
  });

  getActivityLogs = catchAsync(async (req: Request, res: Response) => {
    const { page, limit } = getPaginationOptions(req.query);
    const skip = (page - 1) * limit;

    const filter: Record<string, any> = {};
    if (req.query.userId) {
      filter.user = req.query.userId;
    }
    if (req.query.action) {
      filter.action = req.query.action;
    }

    const logs = await ActivityLog.find(filter)
      .populate('user', 'name email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalItems = await ActivityLog.countDocuments(filter);
    const pagination = getPaginationMetadata(totalItems, page, limit);

    sendResponse(res, 200, 'Activity logs fetched successfully', logs, pagination);
  });
}
