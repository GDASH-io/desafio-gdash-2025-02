import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type WeatherLogDocument = WeatherLog & Document;

@Schema({ timestamps: true })
export class WeatherLog {
  @Prop({ required: true })
  temperatura: number;

  @Prop()
  temperatura_min: number;

  @Prop()
  temperatura_max: number;

  @Prop({ required: true })
  umidade: number;

  @Prop()
  pressao: number;

  @Prop()
  velocidade_vento: number;

  @Prop()
  direcao_vento: number;

  @Prop()
  condicao: string;

  @Prop()
  descricao: string;

  @Prop({ required: true })
  cidade: string;

  @Prop()
  pais: string;

  @Prop()
  latitude: number;

  @Prop()
  longitude: number;

  @Prop({ required: true })
  timestamp: string;

  @Prop({ type: Object })
  raw_data?: any;
}

export const WeatherLogSchema = SchemaFactory.createForClass(WeatherLog);

