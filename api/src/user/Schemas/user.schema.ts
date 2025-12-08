import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { IsNotEmpty } from 'class-validator';
import { Document } from 'mongoose';

@Schema({ timestamps: true }) // Habilita os campos createdAt e updatedAt
@Schema()
export class User extends Document {
  @IsNotEmpty()
  @Prop({ required: true, unique: true })
  name: string;

  @IsNotEmpty()
  @Prop({ required: true, unique: true })
  email: string;

  @IsNotEmpty()
  @Prop({ required: false })
  password: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
