import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ReceiptDocument = Receipt & Document;

export enum PaymentMethod {
  CASH = 'cash',
  CARD = 'card',
  MOBILE = 'mobile',
  OTHER = 'other',
}

@Schema({ timestamps: true })
export class Receipt {
  @Prop({ type: Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Store', required: true, index: true })
  storeId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Order', required: true })
  orderId: Types.ObjectId;

  @Prop({ required: true })
  receiptNumber: string;

  @Prop({ required: true })
  subtotal: number;

  @Prop({ required: true })
  tax: number;

  @Prop({ default: 0 })
  discount: number;

  @Prop({ default: 0 })
  tip: number;

  @Prop({ required: true })
  total: number;

  @Prop({ type: String, enum: PaymentMethod, required: true })
  paymentMethod: PaymentMethod;

  @Prop({ required: true })
  paidAmount: number;

  @Prop({ default: 0 })
  changeAmount: number;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  cashierId: Types.ObjectId;

  @Prop()
  customerName: string;

  @Prop()
  customerEmail: string;

  @Prop()
  notes: string;
}

export const ReceiptSchema = SchemaFactory.createForClass(Receipt);

// Indexes
ReceiptSchema.index({ tenantId: 1, storeId: 1, receiptNumber: 1 }, { unique: true });
ReceiptSchema.index({ tenantId: 1, storeId: 1, createdAt: -1 });
ReceiptSchema.index({ tenantId: 1, orderId: 1 });
