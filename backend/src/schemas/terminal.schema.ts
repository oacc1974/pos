import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type TerminalDocument = Terminal & Document;

@Schema({ timestamps: true })
export class Terminal {
  @Prop({ type: Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Store', required: true, index: true })
  storeId: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  code: string;

  @Prop()
  deviceId: string;

  @Prop()
  ipAddress: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop()
  lastActivity: Date;

  @Prop({ type: Object })
  settings: {
    defaultPrinterId?: string;
    autoOpenCashDrawer?: boolean;
    soundEnabled?: boolean;
    receiptCopies?: number;
  };
}

export const TerminalSchema = SchemaFactory.createForClass(Terminal);

// Indexes
TerminalSchema.index({ tenantId: 1, storeId: 1 });
TerminalSchema.index({ tenantId: 1, code: 1 }, { unique: true });
TerminalSchema.index({ tenantId: 1, isActive: 1 });
