import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type TenantDocument = Tenant & Document;

@Schema({ timestamps: true })
export class Tenant {
  @Prop({ required: true, unique: true })
  name: string;

  @Prop({ required: true })
  businessName: string;

  @Prop()
  taxId: string;

  @Prop()
  email: string;

  @Prop()
  phone: string;

  @Prop()
  address: string;

  @Prop()
  city: string;

  @Prop()
  country: string;

  @Prop()
  logo: string;

  @Prop({ default: 'USD' })
  currency: string;

  @Prop({ default: 'America/New_York' })
  timezone: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: Object })
  settings: {
    allowTableMerge?: boolean;
    allowTableSplit?: boolean;
    allowBillSplit?: boolean;
    autoSendToKitchen?: boolean;
    requireWaiterLogin?: boolean;
    enableTips?: boolean;
    tipPercentages?: number[];
  };

  @Prop()
  subscriptionPlan: string;

  @Prop()
  subscriptionExpiresAt: Date;
}

export const TenantSchema = SchemaFactory.createForClass(Tenant);

// Indexes
TenantSchema.index({ name: 1 });
TenantSchema.index({ isActive: 1 });
