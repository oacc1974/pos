import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order, OrderDocument } from '../../schemas/order.schema';
import { Receipt, ReceiptDocument } from '../../schemas/receipt.schema';
import { Product, ProductDocument } from '../../schemas/product.schema';
import { User, UserDocument } from '../../schemas/user.schema';
import { Table, TableDocument } from '../../schemas/table.schema';

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    @InjectModel(Receipt.name) private receiptModel: Model<ReceiptDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Table.name) private tableModel: Model<TableDocument>,
  ) {}

  async getOverview(tenantId: string, storeId?: string): Promise<any> {
    const query: any = { tenantId };
    if (storeId) query.storeId = storeId;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalOrders,
      activeOrders,
      totalSales,
      totalProducts,
      totalUsers,
      totalTables,
      occupiedTables,
    ] = await Promise.all([
      this.orderModel.countDocuments({ ...query, createdAt: { $gte: today } }),
      this.orderModel.countDocuments({
        ...query,
        status: { $in: ['pending', 'preparing', 'ready'] },
      }),
      this.receiptModel.aggregate([
        { $match: { ...query, createdAt: { $gte: today } } },
        { $group: { _id: null, total: { $sum: '$total' } } },
      ]),
      this.productModel.countDocuments({ tenantId, isActive: true }),
      this.userModel.countDocuments({ tenantId, isActive: true }),
      this.tableModel.countDocuments({ ...query, isActive: true }),
      this.tableModel.countDocuments({ ...query, status: 'occupied' }),
    ]);

    return {
      totalOrders,
      activeOrders,
      totalSales: totalSales[0]?.total || 0,
      totalProducts,
      totalUsers,
      totalTables,
      occupiedTables,
      availableTables: totalTables - occupiedTables,
    };
  }

  async getSalesAnalytics(
    tenantId: string,
    storeId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<any> {
    const receipts = await this.receiptModel
      .find({
        tenantId,
        storeId,
        createdAt: { $gte: startDate, $lte: endDate },
      })
      .exec();

    const totalSales = receipts.reduce((sum, r: any) => sum + r.total, 0);
    const totalTax = receipts.reduce((sum, r: any) => sum + r.tax, 0);
    const totalTips = receipts.reduce((sum, r: any) => sum + (r.tip || 0), 0);
    const averageTicket = receipts.length > 0 ? totalSales / receipts.length : 0;

    const byPaymentMethod = receipts.reduce((acc: any, r: any) => {
      acc[r.paymentMethod] = (acc[r.paymentMethod] || 0) + r.total;
      return acc;
    }, {});

    const dailySales = receipts.reduce((acc: any, r: any) => {
      const date = r.createdAt.toISOString().split('T')[0];
      acc[date] = (acc[date] || 0) + r.total;
      return acc;
    }, {});

    return {
      totalReceipts: receipts.length,
      totalSales,
      totalTax,
      totalTips,
      averageTicket,
      byPaymentMethod,
      dailySales,
    };
  }

  async getTopProducts(
    tenantId: string,
    storeId: string,
    startDate: Date,
    endDate: Date,
    limit: number = 10,
  ): Promise<any> {
    const orders = await this.orderModel
      .find({
        tenantId,
        storeId,
        createdAt: { $gte: startDate, $lte: endDate },
        status: 'paid',
      })
      .populate('items.productId', 'name price')
      .exec();

    const productStats = {};

    orders.forEach((order) => {
      order.items.forEach((item: any) => {
        const productId = item.productId?._id?.toString();
        if (!productId) return;

        if (!productStats[productId]) {
          productStats[productId] = {
            productId,
            name: item.productId.name,
            quantity: 0,
            revenue: 0,
          };
        }

        productStats[productId].quantity += item.quantity;
        productStats[productId].revenue += item.price * item.quantity;
      });
    });

    return Object.values(productStats)
      .sort((a: any, b: any) => b.revenue - a.revenue)
      .slice(0, limit);
  }

  async getWaiterPerformance(
    tenantId: string,
    storeId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<any> {
    const orders = await this.orderModel
      .find({
        tenantId,
        storeId,
        createdAt: { $gte: startDate, $lte: endDate },
        status: 'paid',
      })
      .populate('waiterId', 'name email')
      .exec();

    const waiterStats = {};

    orders.forEach((order) => {
      const waiterId = order.waiterId?._id?.toString();
      if (!waiterId) return;

      if (!waiterStats[waiterId]) {
        waiterStats[waiterId] = {
          waiterId,
          name: (order.waiterId as any).name,
          orders: 0,
          totalSales: 0,
        };
      }

      waiterStats[waiterId].orders += 1;
      waiterStats[waiterId].totalSales += order.total;
    });

    return Object.values(waiterStats).sort(
      (a: any, b: any) => b.totalSales - a.totalSales,
    );
  }

  async getHourlySales(
    tenantId: string,
    storeId: string,
    date: Date,
  ): Promise<any> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const receipts = await this.receiptModel
      .find({
        tenantId,
        storeId,
        createdAt: { $gte: startOfDay, $lte: endOfDay },
      })
      .exec();

    const hourlySales = Array(24).fill(0);

    receipts.forEach((receipt: any) => {
      const hour = receipt.createdAt.getHours();
      hourlySales[hour] += receipt.total;
    });

    return hourlySales.map((sales, hour) => ({
      hour: `${hour.toString().padStart(2, '0')}:00`,
      sales,
    }));
  }
}
