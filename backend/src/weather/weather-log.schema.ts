import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class WeatherLog extends Document {
  @Prop() city: string;
  @Prop() temperature: number;
  @Prop() humidity: number;
  @Prop() windSpeed: number;
  @Prop() condition: string;
  @Prop() rainProbability: number;
}

export const WeatherLogSchema = SchemaFactory.createForClass(WeatherLog);
