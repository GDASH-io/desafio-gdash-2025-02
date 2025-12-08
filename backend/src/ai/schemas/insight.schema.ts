import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type InsightDocument = Insight & Document;

@Schema({ timestamps: true })
export class Insight {
  @Prop({ required: true })
  type: string; // 'automatic', 'on-demand', 'scheduled'

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  content: string;

  @Prop({ type: Object })
  metadata?: {
    dataPoints?: number;
    startDate?: Date;
    endDate?: Date;
    averageTemp?: number;
    maxTemp?: number;
    minTemp?: number;
    [key: string]: any;
  };

  @Prop({ default: Date.now })
  generatedAt: Date;
}

export const InsightSchema = SchemaFactory.createForClass(Insight);
