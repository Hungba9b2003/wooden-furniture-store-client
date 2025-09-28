import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Category extends Document {
  @Prop({ 
    required: true, 
    trim: true, 
    unique: true
  })
  name: string;

  @Prop({  unique: true, trim: true })
  slug: string;
 
  @Prop({ trim: true, default: '' })
  description?: string;
  
  @Prop({ type: Types.ObjectId, ref: 'Category', default: null })
  parent_category_id: Types.ObjectId;
}

export const CategorySchema = SchemaFactory.createForClass(Category);
// Đảm bảo unique index được tạo rõ ràng ở mức schema
CategorySchema.index({ name: 1 }, { unique: true });
CategorySchema.index({ slug: 1 }, { unique: true });