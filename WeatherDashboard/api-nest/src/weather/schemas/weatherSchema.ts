import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({
    versionKey: false,
    timestamps: true,
})
export class Weather extends Document {
    @Prop({ required: true })
    temperature: number;

    @Prop({ required: true })
    humidity: number;

    @Prop({ required: true })
    date: Date;

    @Prop({ required: true })
    location: string;

    @Prop({ required: true })
    rain: number;

    @Prop()
    rainProbability?: number;

    @Prop()
    windSpeed?: number;

    @Prop()
    clouds?: number;
}

export const WeatherSchema = SchemaFactory.createForClass(Weather);