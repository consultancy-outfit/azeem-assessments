import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type AgentTemplateDocument = HydratedDocument<AgentTemplate>;

@Schema({ timestamps: true })
export class AgentTemplate {
  @Prop({ required: true, unique: true })
  templateId!: string;

  @Prop({ required: true })
  title!: string;

  @Prop({ required: true })
  description!: string;

  @Prop({ required: true })
  icon!: string;

  @Prop({ type: [String], default: [] })
  suggestedModels!: string[];

  @Prop({ type: [String], default: [] })
  tools!: string[];
}

export const AgentTemplateSchema = SchemaFactory.createForClass(AgentTemplate);
