import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type WeatherDocument = HydratedDocument<Weather>;

@Schema({ timestamps: true })
export class Weather {
  @Prop({ required: true })
  city: string;

  @Prop({ required: true })
  timestamp: number;

  @Prop({ required: true })
  temp: number;

  @Prop({ required: true })
  feels_like: number;

  @Prop({ required: true })
  humidity: number;

  @Prop({ required: true })
  pressure: number;

  @Prop({ required: true })
  wind_speed: number;

  @Prop({ required: true })
  uv_index: number;

  @Prop({ required: true })
  condition: string;

  @Prop({ required: true })
  icon: string;
}

export const WeatherSchema = SchemaFactory.createForClass(Weather);
