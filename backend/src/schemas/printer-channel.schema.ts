import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PrinterChannelDocument = PrinterChannel & Document;

@Schema({ timestamps: true })
export class PrinterChannel {
  @Prop({ type: Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Store', required: true, index: true })
  storeId: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop()
  description: string;

  @Prop()
  printerIp: string;

  @Prop()
  printerPort: number;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: 0 })
  sortOrder: number;
}

export const PrinterChannelSchema = SchemaFactory.createForClass(PrinterChannel);

// Indexes
PrinterChannelSchema.index({ tenantId: 1, storeId: 1, name: 1 });
PrinterChannelSchema.index({ tenantId: 1, storeId: 1, isActive: 1 });
