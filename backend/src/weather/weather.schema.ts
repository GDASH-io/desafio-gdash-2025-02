import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { Document } from 'mongoose'

@Schema({ timestamps: true })
export class WeatherLog extends Document {
  @Prop() location: string
  @Prop() temperature: number
  @Prop() humidity: number
  @Prop() windSpeed: number
  @Prop() condition: string
  @Prop() precipitationProbability: number
  @Prop() timestamp: Date
}

export const WeatherLogSchema = SchemaFactory.createForClass(WeatherLog)

