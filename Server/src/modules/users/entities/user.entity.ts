import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum UserRole {
  Admin = 'Admin',
  Staff = 'Staff',
}

@Schema({ timestamps: true })
export class User extends Document {
  @Prop({ required: true, unique: true, trim: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop({ required: true, trim: true })
  fullName: string;

  @Prop({ trim: true })
  phone?: string;

  @Prop({ type: [String], default: [] })
  addresses: string[];

  @Prop({ type: Date })
  lastLoginAt?: Date;

  @Prop({ type: String, enum: UserRole, default: UserRole.Staff })
  role: UserRole;
}

export const UserSchema = SchemaFactory.createForClass(User);