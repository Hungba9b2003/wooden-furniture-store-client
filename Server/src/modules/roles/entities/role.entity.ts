import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ collection: 'roles' })
export class Role extends Document {
  @Prop({ required: true, unique: true, trim: true })
  role_name: string; // VD: 'admin', 'employee'
}

export const RoleSchema = SchemaFactory.createForClass(Role);