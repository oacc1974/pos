import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Modifier, ModifierDocument } from '../../schemas/modifier.schema';

@Injectable()
export class ModifiersService {
  constructor(
    @InjectModel(Modifier.name) private modifierModel: Model<ModifierDocument>,
  ) {}

  async create(tenantId: string, createModifierDto: any): Promise<Modifier> {
    const modifier = new this.modifierModel({
      ...createModifierDto,
      tenantId,
    });
    return modifier.save();
  }

  async findAll(tenantId: string): Promise<Modifier[]> {
    return this.modifierModel
      .find({ tenantId, isActive: true })
      .sort({ name: 1 })
      .exec();
  }

  async findOne(tenantId: string, id: string): Promise<Modifier> {
    const modifier = await this.modifierModel
      .findOne({ _id: id, tenantId })
      .exec();

    if (!modifier) {
      throw new NotFoundException('Modifier not found');
    }

    return modifier;
  }

  async update(tenantId: string, id: string, updateModifierDto: any): Promise<Modifier> {
    const modifier = await this.modifierModel
      .findOneAndUpdate(
        { _id: id, tenantId },
        updateModifierDto,
        { new: true },
      )
      .exec();

    if (!modifier) {
      throw new NotFoundException('Modifier not found');
    }

    return modifier;
  }

  async remove(tenantId: string, id: string): Promise<void> {
    const result = await this.modifierModel
      .findOneAndUpdate(
        { _id: id, tenantId },
        { isActive: false },
        { new: true },
      )
      .exec();

    if (!result) {
      throw new NotFoundException('Modifier not found');
    }
  }
}
