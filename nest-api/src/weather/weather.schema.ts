import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type WeatherDocument = Weather & Document;

@Schema({ timestamps: true })
export class Weather {
  @Prop({ type: Date, required: true })
  timestamp: Date;

  @Prop({ required: true })
  latitude: number;

  @Prop({ required: true })
  longitude: number;

  @Prop({ type: Object, required: true })
  current: Record<string, any>;

  @Prop({ type: Object, required: true })
  hourly: Record<string, any>;

  @Prop({ type: Object, required: true })
  daily: Record<string, any>;
}

export const WeatherSchema = SchemaFactory.createForClass(Weather);