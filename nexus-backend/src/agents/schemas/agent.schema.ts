import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type AgentDocument = HydratedDocument<Agent>;

@Schema({ timestamps: true })
export class Agent {
  @Prop({ required: true, unique: true })
  agentId!: string;

  @Prop({ required: true })
  sessionId!: string;

  @Prop({ type: 'ObjectId', ref: 'User', default: null })
  userId!: string | null;

  @Prop({ required: true })
  name!: string;

  @Prop({ required: true })
  modelId!: string;

  @Prop({ required: true })
  systemPrompt!: string;

  @Prop({ type: [String], default: [] })
  tools!: string[];

  @Prop({ default: 'conversation' })
  memoryType!: string;
}

export const AgentSchema = SchemaFactory.createForClass(Agent);
