import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type TableDocument = Table & Document;

export enum TableStatus {
  AVAILABLE = 'available',
  OCCUPIED = 'occupied',
  RESERVED = 'reserved',
  CLEANING = 'cleaning',
}

@Schema({ timestamps: true })
export class Table {
  @Prop({ type: Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Store', required: true, index: true })
  storeId: Types.ObjectId;

  @Prop({ required: true })
  number: string;

  @Prop()
  name: string;

  @Prop({ default: 4 })
  capacity: number;

  @Prop()
  section: string;

  @Prop({ type: String, enum: TableStatus, default: TableStatus.AVAILABLE })
  status: TableStatus;

  @Prop({ type: Types.ObjectId, ref: 'Order' })
  currentOrderId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  assignedWaiterId: Types.ObjectId;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Table' }], default: [] })
  mergedWith: Types.ObjectId[];

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: Object })
  position: {
    x?: number;
    y?: number;
  };
}

export const TableSchema = SchemaFactory.createForClass(Table);

// Indexes
TableSchema.index({ tenantId: 1, storeId: 1, number: 1 }, { unique: true });
TableSchema.index({ tenantId: 1, storeId: 1, status: 1 });
TableSchema.index({ tenantId: 1, storeId: 1, isActive: 1 });
