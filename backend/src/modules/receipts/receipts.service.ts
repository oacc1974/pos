import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Receipt, ReceiptDocument } from '../../schemas/receipt.schema';

@Injectable()
export class ReceiptsService {
  constructor(
    @InjectModel(Receipt.name) private receiptModel: Model<ReceiptDocument>,
  ) {}

  async create(tenantId: string, createReceiptDto: any): Promise<Receipt> {
    const receipt = new this.receiptModel({
      ...createReceiptDto,
      tenantId,
      receiptNumber: await this.generateReceiptNumber(tenantId),
    });
    return receipt.save();
  }

  async findAll(tenantId: string, filters?: any): Promise<Receipt[]> {
    const query: any = { tenantId };

    if (filters?.storeId) {
      query.storeId = filters.storeId;
    }

    if (filters?.orderId) {
      query.orderId = filters.orderId;
    }

    if (filters?.paymentMethod) {
      query.paymentMethod = filters.paymentMethod;
    }

    if (filters?.date) {
      const startOfDay = new Date(filters.date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(filters.date);
      endOfDay.setHours(23, 59, 59, 999);
      query.createdAt = { $gte: startOfDay, $lte: endOfDay };
    }

    return this.receiptModel
      .find(query)
      .populate('storeId', 'name')
      .populate('orderId', 'orderNumber')
      .populate('cashierId', 'name email')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(tenantId: string, id: string): Promise<Receipt> {
    const receipt = await this.receiptModel
      .findOne({ _id: id, tenantId })
      .populate('storeId')
      .populate('orderId')
      .populate('cashierId')
      .exec();

    if (!receipt) {
      throw new NotFoundException('Receipt not found');
    }

    return receipt;
  }

  async findByOrder(tenantId: string, orderId: string): Promise<Receipt[]> {
    return this.receiptModel
      .find({ tenantId, orderId })
      .populate('cashierId', 'name')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findByReceiptNumber(
    tenantId: string,
    receiptNumber: string,
  ): Promise<Receipt> {
    const receipt = await this.receiptModel
      .findOne({ tenantId, receiptNumber })
      .populate('storeId')
      .populate('orderId')
      .populate('cashierId')
      .exec();

    if (!receipt) {
      throw new NotFoundException('Receipt not found');
    }

    return receipt;
  }

  async getSalesSummary(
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

    const totalSales = receipts.reduce((sum, r) => sum + r.total, 0);
    const totalTax = receipts.reduce((sum, r) => sum + r.tax, 0);
    const totalTips = receipts.reduce((sum, r) => sum + (r.tip || 0), 0);

    const byPaymentMethod = receipts.reduce((acc, r) => {
      acc[r.paymentMethod] = (acc[r.paymentMethod] || 0) + r.total;
      return acc;
    }, {});

    return {
      totalReceipts: receipts.length,
      totalSales,
      totalTax,
      totalTips,
      byPaymentMethod,
    };
  }

  async update(tenantId: string, id: string, updateReceiptDto: any): Promise<Receipt> {
    const receipt = await this.receiptModel
      .findOneAndUpdate(
        { _id: id, tenantId },
        updateReceiptDto,
        { new: true },
      )
      .exec();

    if (!receipt) {
      throw new NotFoundException('Receipt not found');
    }

    return receipt;
  }

  private async generateReceiptNumber(tenantId: string): Promise<string> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const count = await this.receiptModel.countDocuments({
      tenantId,
      createdAt: { $gte: today },
    });

    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    return `RCP-${dateStr}-${(count + 1).toString().padStart(6, '0')}`;
  }
}
