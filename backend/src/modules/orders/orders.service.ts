import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order, OrderDocument } from '../../schemas/order.schema';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
  ) {}

  async create(tenantId: string, createOrderDto: any): Promise<Order> {
    const order = new this.orderModel({
      ...createOrderDto,
      tenantId,
      orderNumber: await this.generateOrderNumber(tenantId),
      status: 'pending',
    });
    return order.save();
  }

  async findAll(tenantId: string, filters?: any): Promise<Order[]> {
    const query: any = { tenantId };

    if (filters?.storeId) {
      query.storeId = filters.storeId;
    }

    if (filters?.status) {
      query.status = filters.status;
    }

    if (filters?.tableId) {
      query.tableId = filters.tableId;
    }

    if (filters?.date) {
      const startOfDay = new Date(filters.date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(filters.date);
      endOfDay.setHours(23, 59, 59, 999);
      query.createdAt = { $gte: startOfDay, $lte: endOfDay };
    }

    return this.orderModel
      .find(query)
      .populate('storeId', 'name')
      .populate('terminalId', 'name code')
      .populate('tableId', 'number name')
      .populate('waiterId', 'name email')
      .populate('items.productId', 'name price')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(tenantId: string, id: string): Promise<Order> {
    const order = await this.orderModel
      .findOne({ _id: id, tenantId })
      .populate('storeId')
      .populate('terminalId')
      .populate('tableId')
      .populate('waiterId')
      .populate('items.productId')
      .exec();

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async findByTable(tenantId: string, tableId: string): Promise<Order[]> {
    return this.orderModel
      .find({
        tenantId,
        tableId,
        status: { $in: ['pending', 'preparing', 'ready'] },
      })
      .populate('items.productId', 'name price')
      .sort({ createdAt: -1 })
      .exec();
  }

  async update(tenantId: string, id: string, updateOrderDto: any): Promise<Order> {
    const order = await this.orderModel
      .findOneAndUpdate(
        { _id: id, tenantId },
        updateOrderDto,
        { new: true },
      )
      .exec();

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async updateStatus(tenantId: string, id: string, status: string): Promise<Order> {
    const validStatuses = ['pending', 'preparing', 'ready', 'served', 'paid', 'cancelled'];
    
    if (!validStatuses.includes(status)) {
      throw new BadRequestException('Invalid status');
    }

    const order = (await this.findOne(tenantId, id)) as any;

    order.status = status as any;

    if (status === 'paid') {
      order.paidAt = new Date();
    }

    return order.save();
  }

  async addItems(tenantId: string, id: string, items: any[]): Promise<Order> {
    const order = (await this.findOne(tenantId, id)) as any;

    if (order.status === 'paid' || order.status === 'cancelled') {
      throw new BadRequestException('Cannot add items to paid or cancelled order');
    }

    order.items.push(...items);
    order.subtotal = this.calculateSubtotal(order.items);
    order.tax = order.subtotal * (order.taxRate / 100);
    order.total = order.subtotal + order.tax - order.discount;

    return order.save();
  }

  async removeItem(tenantId: string, id: string, itemId: string): Promise<Order> {
    const order: any = await this.findOne(tenantId, id);

    if (order.status === 'paid' || order.status === 'cancelled') {
      throw new BadRequestException('Cannot remove items from paid or cancelled order');
    }

    order.items = order.items.filter((item: any) => item._id.toString() !== itemId);
    order.subtotal = this.calculateSubtotal(order.items);
    order.tax = order.subtotal * (order.taxRate / 100);
    order.total = order.subtotal + order.tax - order.discount;

    return order.save();
  }

  async cancel(tenantId: string, id: string, reason: string): Promise<Order> {
    const order = (await this.findOne(tenantId, id)) as any;

    if (order.status === 'paid') {
      throw new BadRequestException('Cannot cancel paid order');
    }

    order.status = 'cancelled' as any;
    order.notes = `${order.notes || ''}\nCancelled: ${reason}`;

    return order.save();
  }

  private calculateSubtotal(items: any[]): number {
    return items.reduce((sum, item) => {
      const itemTotal = item.price * item.quantity;
      const modifiersTotal = item.modifiers?.reduce(
        (modSum: number, mod: any) => modSum + (mod.price || 0),
        0,
      ) || 0;
      return sum + itemTotal + modifiersTotal;
    }, 0);
  }

  private async generateOrderNumber(tenantId: string): Promise<string> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const count = await this.orderModel.countDocuments({
      tenantId,
      createdAt: { $gte: today },
    });

    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    return `ORD-${dateStr}-${(count + 1).toString().padStart(4, '0')}`;
  }
}
