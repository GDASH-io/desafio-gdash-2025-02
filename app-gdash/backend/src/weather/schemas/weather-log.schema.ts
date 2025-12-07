import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type WeatherLogDocument = WeatherLog & Document;

@Schema({ timestamps: true })
export class WeatherLog {
  @Prop({ required: true })
  temperature: string;

  @Prop({ required: true })
  humidity: string;

  @Prop({ required: true })
  windSpeed: string;

  @Prop({ required: true })
  weatherCode: string;

  @Prop()
  condition?: string;

  @Prop({ required: true })
  rain: string;

  @Prop({ required: true })
  timestamp: string;

  @Prop({ default: Date.now })
  createdAt: Date;

  @Prop({ default: Date.now })
  updatedAt: Date;
}

export const WeatherLogSchema = SchemaFactory.createForClass(WeatherLog);

WeatherLogSchema.index({ timestamp: 1 });
WeatherLogSchema.index({ createdAt: -1 });

