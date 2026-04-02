import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ModelDocument = HydratedDocument<Model>;

@Schema({ timestamps: true })
export class Model {
  @Prop({ required: true, unique: true })
  modelId!: string;

  @Prop({ required: true })
  name!: string;

  @Prop({ required: true })
  lab!: string;

  @Prop({ required: true })
  labIcon!: string;

  @Prop({ type: [String], default: [] })
  category!: string[];

  @Prop({ required: true })
  contextWindow!: number;

  @Prop({ required: true })
  inputPricePer1M!: number;

  @Prop({ required: true })
  outputPricePer1M!: number;

  @Prop({ default: false })
  isFree!: boolean;

  @Prop({ default: false })
  isOpenSource!: boolean;

  @Prop({ default: '' })
  license!: string;

  @Prop({ default: false })
  multimodal!: boolean;

  @Prop({ enum: ['fast', 'medium', 'slow'], default: 'medium' })
  speed!: 'fast' | 'medium' | 'slow';

  @Prop({ type: [String], default: [] })
  bestFor!: string[];

  @Prop({ default: 0 })
  rating!: number;

  @Prop({ default: 0 })
  reviewCount!: number;

  @Prop({ default: '' })
  description!: string;

  @Prop({ type: [String], default: [] })
  useCases!: string[];

  @Prop({
    type: {
      MMLU: { type: Number, default: 0 },
      HumanEval: { type: Number, default: 0 },
      MATH: { type: Number, default: 0 },
    },
    default: () => ({ MMLU: 0, HumanEval: 0, MATH: 0 }),
  })
  benchmarks!: { MMLU: number; HumanEval: number; MATH: number };

  @Prop({ type: [String], default: [] })
  tags!: string[];

  @Prop({ default: true })
  isLive!: boolean;

  @Prop({ default: false })
  isFeatured!: boolean;

  @Prop({ default: false })
  isTrending!: boolean;
}

export const ModelSchema = SchemaFactory.createForClass(Model);
