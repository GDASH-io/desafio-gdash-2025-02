import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type WeatherLogDocument = WeatherLog & Document;

@Schema({ timestamps: true, collection: 'weather_logs' })
export class WeatherLog {
  @Prop({ required: true, index: true })
  timestamp: Date;

  @Prop({ required: true })
  latitude: number;

  @Prop({ required: true })
  longitude: number;

  @Prop({ required: false })
  timezone?: string;

  @Prop({ required: false })
  elevation?: number;

  // Current conditions
  @Prop({ required: true })
  temperature_2m: number;

  @Prop({ required: true, min: 0, max: 100 })
  relative_humidity_2m: number;

  @Prop({ required: false })
  apparent_temperature?: number;

  @Prop({ required: false, default: 0 })
  precipitation: number;

  @Prop({ required: false, default: 0 })
  rain: number;

  @Prop({ required: false, default: 0 })
  snowfall: number;

  @Prop({ required: true })
  weather_code: number;

  @Prop({ required: false, default: 0, min: 0, max: 100 })
  cloud_cover: number;

  @Prop({ required: false })
  pressure_msl?: number;

  @Prop({ required: false })
  surface_pressure?: number;

  // Wind
  @Prop({ required: false, default: 0 })
  wind_speed_10m: number;

  @Prop({ required: false, min: 0, max: 360 })
  wind_direction_10m?: number;

  @Prop({ required: false })
  wind_gusts_10m?: number;

  // Additional data
  @Prop({ required: false })
  visibility?: number;

  @Prop({ required: false })
  uv_index?: number;

  @Prop({ required: false, enum: [0, 1] })
  is_day?: number;

  // Metadata
  @Prop({ required: false })
  collected_at?: Date;

  @Prop({ required: false })
  source?: string;

  @Prop({ required: false })
  api_provider?: string;

  // Timestamps
  createdAt?: Date;
  updatedAt?: Date;
}

export const WeatherLogSchema = SchemaFactory.createForClass(WeatherLog);

// Indexes for performance
WeatherLogSchema.index({ timestamp: -1 });
WeatherLogSchema.index({ createdAt: -1 });
WeatherLogSchema.index({ latitude: 1, longitude: 1 });
WeatherLogSchema.index({ temperature_2m: 1 });
WeatherLogSchema.index({ weather_code: 1 });


