import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type WeatherLogDocument = HydratedDocument<WeatherLog>;

@Schema({ timestamps: true })
export class WeatherLog {
    @Prop({ required: true })
    temperature: number;

    @Prop({ required: true })
    rain: number;

    @Prop({ required: false, default: 0 })
    windSpeed: number;

    @Prop({ required: false, default: 0 })
    apparentTemperature: number;

    @Prop({ required: true })
    source: string;
}

export const WeatherLogSchema = SchemaFactory.createForClass(WeatherLog);
