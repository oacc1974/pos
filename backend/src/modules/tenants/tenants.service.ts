import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Tenant, TenantDocument } from '../../schemas/tenant.schema';

@Injectable()
export class TenantsService {
  constructor(
    @InjectModel(Tenant.name) private tenantModel: Model<TenantDocument>,
  ) {}

  async create(createTenantDto: any): Promise<Tenant> {
    const tenant = new this.tenantModel(createTenantDto);
    return tenant.save();
  }

  async findAll(): Promise<Tenant[]> {
    return this.tenantModel
      .find({ isActive: true })
      .select('-settings')
      .sort({ name: 1 })
      .exec();
  }

  async findOne(id: string): Promise<Tenant> {
    const tenant = await this.tenantModel.findById(id).exec();

    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }

    return tenant;
  }

  async findByEmail(email: string): Promise<Tenant> {
    const tenant = await this.tenantModel.findOne({ email }).exec();

    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }

    return tenant;
  }

  async update(id: string, updateTenantDto: any): Promise<Tenant> {
    const tenant = await this.tenantModel
      .findByIdAndUpdate(id, updateTenantDto, { new: true })
      .exec();

    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }

    return tenant;
  }

  async updateSettings(id: string, settings: any): Promise<Tenant> {
    const tenant = await this.tenantModel
      .findByIdAndUpdate(
        id,
        { settings },
        { new: true },
      )
      .exec();

    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }

    return tenant;
  }

  async updateSubscription(
    id: string,
    subscriptionData: any,
  ): Promise<Tenant> {
    const tenant = await this.tenantModel
      .findByIdAndUpdate(
        id,
        {
          'subscription.plan': subscriptionData.plan,
          'subscription.status': subscriptionData.status,
          'subscription.startDate': subscriptionData.startDate,
          'subscription.endDate': subscriptionData.endDate,
        },
        { new: true },
      )
      .exec();

    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }

    return tenant;
  }

  async toggleActive(id: string): Promise<Tenant> {
    const tenant: any = await this.findOne(id);
    tenant.isActive = !tenant.isActive;
    return tenant.save();
  }

  async remove(id: string): Promise<void> {
    const result = await this.tenantModel
      .findByIdAndUpdate(id, { isActive: false }, { new: true })
      .exec();

    if (!result) {
      throw new NotFoundException('Tenant not found');
    }
  }

  async getStats(): Promise<any> {
    const total = await this.tenantModel.countDocuments({ isActive: true });
    const byPlan = await this.tenantModel.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$subscription.plan', count: { $sum: 1 } } },
    ]);

    return {
      total,
      byPlan: byPlan.reduce((acc, item) => {
        acc[item._id || 'free'] = item.count;
        return acc;
      }, {}),
    };
  }
}
