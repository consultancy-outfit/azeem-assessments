import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type TokenStatDocument = HydratedDocument<TokenStat>;

@Schema({ timestamps: true })
export class TokenStat {
  @Prop({ required: true })
  sessionId!: string;

  @Prop({ type: 'ObjectId', ref: 'User', default: null })
  userId!: string | null;

  @Prop({ required: true })
  agentName!: string;

  @Prop({ required: true })
  actionType!: string;

  @Prop({ required: true })
  inputTokens!: number;

  @Prop({ required: true })
  outputTokens!: number;

  @Prop({ required: true })
  totalTokens!: number;

  @Prop({ required: true })
  estimatedCostUSD!: number;

  @Prop({ required: true })
  modelId!: string;

  @Prop({ required: true })
  timestamp!: Date;
}

export const TokenStatSchema = SchemaFactory.createForClass(TokenStat);
