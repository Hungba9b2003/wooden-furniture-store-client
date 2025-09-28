import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ collection: 'contact_infos' })
export class ContactInfo extends Document {
  @Prop({ required: true, unique: true, trim: true })
  channel_name: string; // VD: 'Facebook', 'Zalo'

  @Prop({ required: true, trim: true })
  value: string; // VD: 'https://facebook.com/shop', '0987654321'

  @Prop({ trim: true })
  icon: string; // VD: 'fa-facebook'

  @Prop({ type: Number, default: 0 })
  display_order: number;
}

export const ContactInfoSchema = SchemaFactory.createForClass(ContactInfo);