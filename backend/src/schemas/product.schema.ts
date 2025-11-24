import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ProductDocument = Product & Document;

@Schema({ timestamps: true })
export class Product {
  @Prop({ type: Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop()
  description: string;

  @Prop()
  sku: string;

  @Prop({ required: true })
  price: number;

  @Prop({ default: 0 })
  cost: number;

  @Prop({ type: Types.ObjectId, ref: 'Category' })
  categoryId: Types.ObjectId;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Modifier' }], default: [] })
  modifierIds: Types.ObjectId[];

  @Prop()
  image: string;

  @Prop({ type: [String], default: [] })
  images: string[];

  @Prop({ type: Types.ObjectId, ref: 'PrinterChannel' })
  printerChannelId: Types.ObjectId;

  @Prop({ default: 0 })
  taxRate: number;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: true })
  isAvailable: boolean;

  @Prop({ default: 0 })
  sortOrder: number;

  @Prop({ type: Object })
  inventory: {
    trackInventory?: boolean;
    currentStock?: number;
    lowStockAlert?: number;
  };
}

export const ProductSchema = SchemaFactory.createForClass(Product);

// Indexes
ProductSchema.index({ tenantId: 1, name: 1 });
ProductSchema.index({ tenantId: 1, categoryId: 1 });
ProductSchema.index({ tenantId: 1, isActive: 1, isAvailable: 1 });
ProductSchema.index({ tenantId: 1, sku: 1 });
