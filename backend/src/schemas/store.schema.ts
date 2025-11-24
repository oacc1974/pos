import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type StoreDocument = Store & Document;

@Schema({ timestamps: true })
export class Store {
  @Prop({ type: Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop()
  code: string;

  @Prop({ required: true })
  address: string;

  @Prop()
  city: string;

  @Prop()
  state: string;

  @Prop()
  zipCode: string;

  @Prop()
  country: string;

  @Prop()
  phone: string;

  @Prop()
  email: string;

  @Prop({ default: 'USD' })
  currency: string;

  @Prop({ default: 'America/New_York' })
  timezone: string;

  @Prop({ type: [String], default: [] })
  taxRates: string[];

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: Object })
  settings: {
    enableTableService?: boolean;
    enableTakeout?: boolean;
    enableDelivery?: boolean;
    autoCloseOrders?: boolean;
    orderPrefix?: string;
  };
}

export const StoreSchema = SchemaFactory.createForClass(Store);

// Indexes
StoreSchema.index({ tenantId: 1, name: 1 });
StoreSchema.index({ tenantId: 1, isActive: 1 });
StoreSchema.index({ tenantId: 1, code: 1 });
