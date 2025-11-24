import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ModifierDocument = Modifier & Document;

export interface ModifierOption {
  name: string;
  price: number;
  isDefault?: boolean;
}

@Schema({ timestamps: true })
export class Modifier {
  @Prop({ type: Types.ObjectId, ref: 'Tenant', required: true, index: true })
  tenantId: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop()
  description: string;

  @Prop({ default: false })
  isRequired: boolean;

  @Prop({ default: false })
  allowMultiple: boolean;

  @Prop({ default: 1 })
  minSelection: number;

  @Prop()
  maxSelection: number;

  @Prop({ type: [Object], default: [] })
  options: ModifierOption[];

  @Prop({ default: 0 })
  sortOrder: number;

  @Prop({ default: true })
  isActive: boolean;
}

export const ModifierSchema = SchemaFactory.createForClass(Modifier);

// Indexes
ModifierSchema.index({ tenantId: 1, name: 1 });
ModifierSchema.index({ tenantId: 1, isActive: 1 });
