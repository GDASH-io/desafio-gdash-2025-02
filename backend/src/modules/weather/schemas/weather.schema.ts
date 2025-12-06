import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type WeatherDocument = Weather & Document;

@Schema({ collection: 'weather_logs', timestamps: true })
export class Weather {
  @Prop({ required: true, index: true })
  location: string;

  @Prop({ required: true })
  lat: number;

  @Prop({ required: true })
  lon: number;

  @Prop({ required: true, index: true })
  timestamp: Date;

  @Prop({ required: true })
  temperature_c: number;

  @Prop({ required: true })
  humidity_pct: number;

  @Prop({ required: true })
  wind_speed_m_s: number;

  @Prop()
  condition: string;

  @Prop()
  precip_probability_pct: number;

  @Prop({ type: Object })
  insights: any;
}

export const WeatherSchema = SchemaFactory.createForClass(Weather);
WeatherSchema.index({ timestamp: 1 });
WeatherSchema.index({ location: 1, timestamp: 1 }, { unique: true });
