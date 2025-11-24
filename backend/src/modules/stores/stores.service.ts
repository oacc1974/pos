import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Store, StoreDocument } from '../../schemas/store.schema';

@Injectable()
export class StoresService {
  constructor(
    @InjectModel(Store.name) private storeModel: Model<StoreDocument>,
  ) {}

  async create(tenantId: string, createStoreDto: any): Promise<Store> {
    const store = new this.storeModel({
      ...createStoreDto,
      tenantId,
    });
    return store.save();
  }

  async findAll(tenantId: string): Promise<Store[]> {
    return this.storeModel.find({ tenantId, isActive: true }).exec();
  }

  async findOne(tenantId: string, id: string): Promise<Store> {
    const store = await this.storeModel.findOne({ _id: id, tenantId }).exec();
    if (!store) {
      throw new NotFoundException('Store not found');
    }
    return store;
  }

  async update(tenantId: string, id: string, updateStoreDto: any): Promise<Store> {
    const store = await this.storeModel
      .findOneAndUpdate(
        { _id: id, tenantId },
        updateStoreDto,
        { new: true },
      )
      .exec();

    if (!store) {
      throw new NotFoundException('Store not found');
    }

    return store;
  }

  async remove(tenantId: string, id: string): Promise<void> {
    const result = await this.storeModel
      .findOneAndUpdate(
        { _id: id, tenantId },
        { isActive: false },
        { new: true },
      )
      .exec();

    if (!result) {
      throw new NotFoundException('Store not found');
    }
  }
}
