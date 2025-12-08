import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type WeatherDocument = Weather & Document;

@Schema({ timestamps: true })
export class Weather {
  @Prop({ required: true })
  location: string;

  @Prop({ required: true })
  latitude: number;

  @Prop({ required: true })
  longitude: number;

  @Prop({ required: true })
  timestamp: Date;

  @Prop({ required: true })
  temperature: number;

  @Prop()
  apparent_temperature: number;

  @Prop({ required: true })
  humidity: number;

  @Prop({ default: 0 })
  precipitation: number;

  @Prop({ default: 0 })
  rain: number;

  @Prop()
  weather_code: number;

  @Prop({ required: true })
  wind_speed: number;

  @Prop()
  wind_direction: number;
}

export const WeatherSchema = SchemaFactory.createForClass(Weather);

WeatherSchema.index({ timestamp: -1 });
WeatherSchema.index({ location: 1, timestamp: -1 });
