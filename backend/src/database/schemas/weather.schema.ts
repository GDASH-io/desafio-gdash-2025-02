import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({
  collection: 'weather',
  timestamps: { createdAt: 'created_at', updatedAt: false },
})
export class Weather extends Document {
  @Prop({ required: true }) temperature: number;
  @Prop({ required: true }) humidity: number;
  @Prop({ required: true }) wind_speed: number;

  @Prop({ required: true }) condition: string;

  @Prop({ required: true }) weather_code: number;

  @Prop({ required: false }) precipitation_mm: number;
  @Prop({ required: false }) rain_probability: number;

  @Prop({ required: true }) source: string;

  @Prop({ type: Date })
  created_at: Date;
}
export const WeatherSchema = SchemaFactory.createForClass(Weather);
