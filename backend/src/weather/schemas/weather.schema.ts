import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type WeatherDocument = Weather & Document;

@Schema({ timestamps: { createdAt: 'created_at', updatedAt: false } })
export class Weather {
  @Prop()
  source: string;

  @Prop()
  collected_at: Date;

  @Prop({ type: Object })
  location: { lat: number; lon: number };

  @Prop({ type: Object })
  weather: any;

  @Prop()
  created_at: Date;
}

export const WeatherSchema = SchemaFactory.createForClass(Weather);
