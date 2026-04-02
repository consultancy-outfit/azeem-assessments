import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type SessionDocument = HydratedDocument<Session>;

@Schema({ _id: false })
export class ChatHistoryItem {
  @Prop({ required: true })
  role!: string;

  @Prop({ required: true })
  content!: string;

  @Prop({ required: true })
  modelId!: string;

  @Prop({ required: true })
  tokens!: number;

  @Prop({ required: true })
  timestamp!: Date;
}

@Schema({ _id: false })
export class PromptHistoryItem {
  @Prop({ required: true })
  promptText!: string;

  @Prop({ type: [String], default: [] })
  modelRecommendations!: string[];

  @Prop({ type: Object, default: {} })
  answers!: Record<string, string>;

  @Prop({ required: true })
  createdAt!: Date;
}

@Schema({ timestamps: true })
export class Session {
  @Prop({ required: true, unique: true })
  sessionId!: string;

  @Prop({ type: 'ObjectId', ref: 'User', default: null })
  userId!: string | null;

  @Prop({ default: true })
  isGuest!: boolean;

  @Prop({ type: [ChatHistoryItem], default: [] })
  chatHistory!: ChatHistoryItem[];

  @Prop({ type: [PromptHistoryItem], default: [] })
  promptHistory!: PromptHistoryItem[];

  @Prop({ default: '' })
  activeModel!: string;

  @Prop({ type: [String], default: [] })
  modelHistory!: string[];

  @Prop()
  expiresAt!: Date;
}

export const SessionSchema = SchemaFactory.createForClass(Session);
