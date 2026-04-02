import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true })
  name!: string;

  @Prop({ required: true, unique: true, lowercase: true })
  email!: string;

  @Prop({ required: true, select: false })
  passwordHash!: string;

  @Prop({ enum: ['user', 'admin'], default: 'user' })
  role!: 'user' | 'admin';

  @Prop({
    type: {
      defaultModel: { type: String },
      theme: { type: String, default: 'light' },
      language: { type: String, default: 'en' },
    },
  })
  preferences!: {
    defaultModel?: string;
    theme: string;
    language: string;
  };

  @Prop({
    type: {
      totalUsed: { type: Number, default: 0 },
      totalCost: { type: Number, default: 0 },
    },
    default: () => ({ totalUsed: 0, totalCost: 0 }),
  })
  tokenStats!: { totalUsed: number; totalCost: number };
}

export const UserSchema = SchemaFactory.createForClass(User);
