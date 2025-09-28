import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Product } from '../entities/products.entity';

@Schema({ collection: 'product_images' })
export class ProductImage extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Product', required: true })
  product_id: Types.ObjectId;

  @Prop({ required: true, trim: true })
  image_url: string;

  @Prop({ type: Boolean, default: false })
  is_thumbnail: boolean;
}

export const ProductImageSchema = SchemaFactory.createForClass(ProductImage);