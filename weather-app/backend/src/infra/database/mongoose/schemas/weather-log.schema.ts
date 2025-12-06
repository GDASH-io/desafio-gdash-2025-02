import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type WeatherLogDocument = HydratedDocument<WeatherLogSchema>;

@Schema({ collection: 'weather_logs', timestamps: true })
export class WeatherLogSchema {
  @Prop({ required: true })
  location: string;

  @Prop({ required: true })
  latitude: number;

  @Prop({ required: true })
  longitude: number;

  @Prop({ required: true })
  temperature: number;

  @Prop({ required: true })
  humidity: number;

  @Prop({ required: true })
  windSpeed: number;

  @Prop({ required: true })
  weatherCondition: string;

  @Prop()
  rainProbability?: number;

  @Prop({ required: true })
  timestamp: Date;

  @Prop({ default: Date.now })
  collectedAt: Date;
}

export const WeatherLogMongooseSchema =
  SchemaFactory.createForClass(WeatherLogSchema);

WeatherLogMongooseSchema.index({ timestamp: -1 });
WeatherLogMongooseSchema.index({ location: 1 });
WeatherLogMongooseSchema.index({ collectedAt: -1 });
