import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Product } from '../../products/entities/products.entity';

@Schema({ timestamps: true, collection: 'purchase_requests' })
export class PurchaseRequest extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Product', required: true })
  product_id: Types.ObjectId;

  @Prop({ required: true, trim: true })
  customer_name: string;

  @Prop({ required: true, trim: true })
  phone_number: string;

  @Prop({ trim: true })
  email: string;

  @Prop({ trim: true })
  note: string;

  @Prop({
    type: String,
    enum: ['New', 'Contacted', 'Confirmed', 'Canceled'],
    default: 'New',
  })
  status: string;
}

export const PurchaseRequestSchema =
  SchemaFactory.createForClass(PurchaseRequest);