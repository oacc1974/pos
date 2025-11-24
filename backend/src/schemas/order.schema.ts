import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type OrderDocument = Order & Document;

export enum OrderStatus {
  DRAFT = 'draft',
  SENT = 'sent',
  PREPARING = 'preparing',
  READY = 'ready',
  SERVED = 'served',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export interface OrderItem {
  productId: Types.ObjectId;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  modifiers?: {
    modifierId: Types.ObjectId;
    modifierName: string;
    optionName: string;
    price: number;
  }[];
  notes?: string;
  status?: string;
  sentToKitchenAt?: Date;
}

@Schema({ timestamps: true })
export class Order {
  @Prop({ type: Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Store', required: true, index: true })
  storeId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Terminal' })
  terminalId: Types.ObjectId;

  @Prop({ required: true })
  orderNumber: string;

  @Prop({ type: Types.ObjectId, ref: 'Table' })
  tableId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  waiterId: Types.ObjectId;

  @Prop({ type: String, enum: OrderStatus, default: OrderStatus.DRAFT })
  status: OrderStatus;

  @Prop({ type: [Object], default: [] })
  items: OrderItem[];

  @Prop({ required: true, default: 0 })
  subtotal: number;

  @Prop({ default: 0 })
  tax: number;

  @Prop({ default: 0 })
  discount: number;

  @Prop({ default: 0 })
  tip: number;

  @Prop({ required: true, default: 0 })
  total: number;

  @Prop()
  notes: string;

  @Prop()
  customerName: string;

  @Prop({ default: 1 })
  guestCount: number;

  @Prop()
  sentToKitchenAt: Date;

  @Prop()
  completedAt: Date;

  @Prop()
  cancelledAt: Date;

  @Prop()
  cancelReason: string;
}

export const OrderSchema = SchemaFactory.createForClass(Order);

// Indexes
OrderSchema.index({ tenantId: 1, storeId: 1, orderNumber: 1 }, { unique: true });
OrderSchema.index({ tenantId: 1, storeId: 1, status: 1 });
OrderSchema.index({ tenantId: 1, storeId: 1, tableId: 1 });
OrderSchema.index({ tenantId: 1, storeId: 1, createdAt: -1 });
OrderSchema.index({ tenantId: 1, waiterId: 1 });
