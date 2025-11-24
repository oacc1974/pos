import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Category, CategoryDocument } from '../../schemas/category.schema';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
  ) {}

  async create(tenantId: string, createCategoryDto: any): Promise<Category> {
    const category = new this.categoryModel({
      ...createCategoryDto,
      tenantId,
    });
    return category.save();
  }

  async findAll(tenantId: string): Promise<Category[]> {
    return this.categoryModel
      .find({ tenantId, isActive: true })
      .sort({ sortOrder: 1, name: 1 })
      .exec();
  }

  async findOne(tenantId: string, id: string): Promise<Category> {
    const category = await this.categoryModel
      .findOne({ _id: id, tenantId })
      .exec();

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async update(tenantId: string, id: string, updateCategoryDto: any): Promise<Category> {
    const category = await this.categoryModel
      .findOneAndUpdate(
        { _id: id, tenantId },
        updateCategoryDto,
        { new: true },
      )
      .exec();

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async remove(tenantId: string, id: string): Promise<void> {
    const result = await this.categoryModel
      .findOneAndUpdate(
        { _id: id, tenantId },
        { isActive: false },
        { new: true },
      )
      .exec();

    if (!result) {
      throw new NotFoundException('Category not found');
    }
  }

  async reorder(tenantId: string, categoryIds: string[]): Promise<void> {
    const promises = categoryIds.map((id, index) =>
      this.categoryModel.findOneAndUpdate(
        { _id: id, tenantId },
        { sortOrder: index + 1 },
      ),
    );

    await Promise.all(promises);
  }
}
