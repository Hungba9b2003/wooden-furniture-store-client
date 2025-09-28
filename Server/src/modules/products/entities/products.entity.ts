import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Category } from '../../categories/entity/category.entity';

@Schema({ timestamps: true })
export class Product extends Document {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, trim: true })
  slug: string;

  @Prop({ trim: true })
  description: string;

  @Prop({ required: true })
  price: number;

  @Prop()
  discount_price: number;

  @Prop({ default: 0 })
  quantity: number;

  @Prop({ unique: true, sparse: true, trim: true })
  sku: string;

  // Các thuộc tính của nội thất
  @Prop({ trim: true })
  dimensions: string;

  @Prop()
  weight_kg: number;

  @Prop({ trim: true })
  material: string;

  @Prop({ trim: true })
  color: string;

  @Prop({ trim: true })
  brand: string;

  @Prop({ trim: true })
  warranty_period: string;

  @Prop({ default: true })
  assembly_required: boolean;

  @Prop({
    type: String,
    enum: ['published', 'draft', 'archived'],
    default: 'published',
  })
  status: string;

  @Prop({ type: Types.ObjectId, ref: 'Category' })
  category_id: Types.ObjectId;

  @Prop({ type: String })
  image?: string;

  @Prop({ type: String })
  cloudinary_id?: string;

  @Prop({ type: [{ url: String, cloudinaryId: String }], default: [] })
  images?: Array<{ url: string; cloudinaryId: string }>;
}

export const ProductSchema = SchemaFactory.createForClass(Product);