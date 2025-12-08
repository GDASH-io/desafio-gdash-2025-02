import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { IsNotEmpty } from 'class-validator';
import { Document } from 'mongoose';

@Schema()
export class Wheather extends Document {
  @IsNotEmpty()
  @Prop({ required: true })
  pais: string;

  @IsNotEmpty()
  @Prop({ required: true })
  cidade: string;

  @IsNotEmpty()
  @Prop({ required: true })
  temperaturaAtual: number;

  @IsNotEmpty()
  @Prop()
  sensacaoTermica: number;

  @IsNotEmpty()
  @Prop({ required: true })
  temperaturaMin: number;

  @IsNotEmpty()
  @Prop({ required: true })
  temperaturaMax: number;

  @IsNotEmpty()
  @Prop()
  pressao: number;

  @IsNotEmpty()
  @Prop()
  umidade: number;

  @IsNotEmpty()
  @Prop({ required: true })
  descricaoClima: string;

  @IsNotEmpty()
  @Prop()
  ventoVelocidade: number;

  @IsNotEmpty()
  @Prop()
  ventoDirecao: number;

  @IsNotEmpty()
  @Prop({ required: true })
  nuvens: number;

  @IsNotEmpty()
  @Prop({ required: true })
  horaAtual: string;

  @IsNotEmpty()
  @Prop({ required: true })
  timestamp: Date;
}

export const WheatherSchema = SchemaFactory.createForClass(Wheather);
