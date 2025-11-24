import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from '../../schemas/product.schema';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
  ) {}

  async create(tenantId: string, createProductDto: any): Promise<Product> {
    const product = new this.productModel({
      ...createProductDto,
      tenantId,
    });
    return product.save();
  }

  async findAll(tenantId: string, filters?: any): Promise<Product[]> {
    const query: any = { tenantId, isActive: true };
    
    if (filters?.categoryId) {
      query.categoryId = filters.categoryId;
    }
    
    if (filters?.search) {
      query.$or = [
        { name: { $regex: filters.search, $options: 'i' } },
        { description: { $regex: filters.search, $options: 'i' } },
      ];
    }

    return this.productModel
      .find(query)
      .populate('categoryId', 'name color')
      .populate('modifierIds', 'name type')
      .populate('printerChannelIds', 'name type')
      .sort({ sortOrder: 1, name: 1 })
      .exec();
  }

  async findOne(tenantId: string, id: string): Promise<Product> {
    const product = await this.productModel
      .findOne({ _id: id, tenantId })
      .populate('categoryId')
      .populate('modifierIds')
      .populate('printerChannelIds')
      .exec();

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async findByCategory(tenantId: string, categoryId: string): Promise<Product[]> {
    return this.productModel
      .find({ tenantId, categoryId, isActive: true })
      .sort({ sortOrder: 1, name: 1 })
      .exec();
  }

  async update(tenantId: string, id: string, updateProductDto: any): Promise<Product> {
    const product = await this.productModel
      .findOneAndUpdate(
        { _id: id, tenantId },
        updateProductDto,
        { new: true },
      )
      .exec();

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async remove(tenantId: string, id: string): Promise<void> {
    const result = await this.productModel
      .findOneAndUpdate(
        { _id: id, tenantId },
        { isActive: false },
        { new: true },
      )
      .exec();

    if (!result) {
      throw new NotFoundException('Product not found');
    }
  }

  async updateStock(tenantId: string, id: string, quantity: number): Promise<Product> {
    const product = await this.productModel
      .findOneAndUpdate(
        { _id: id, tenantId },
        { $inc: { stock: quantity } },
        { new: true },
      )
      .exec();

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async toggleAvailability(tenantId: string, id: string): Promise<Product> {
    const product: any = await this.findOne(tenantId, id);
    product.isAvailable = !product.isAvailable;
    return product.save();
  }
}
