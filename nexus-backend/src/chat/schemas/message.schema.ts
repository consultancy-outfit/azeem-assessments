import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type MessageDocument = HydratedDocument<Message>;

@Schema({ timestamps: true })
export class Message {
  @Prop({ required: true })
  sessionId!: string;

  @Prop({ required: true })
  role!: 'user' | 'assistant' | 'system';

  @Prop({ required: true })
  content!: string;

  @Prop({ required: true })
  modelId!: string;

  @Prop({ required: true })
  tokens!: number;
}

export const MessageSchema = SchemaFactory.createForClass(Message);
