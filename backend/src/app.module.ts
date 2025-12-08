import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { WeatherModule } from './weather/weather.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { AiModule } from './ai/ai.module';
import * as dotenv from 'dotenv';

dotenv.config();

@Module({
  imports: [
    MongooseModule.forRoot(process.env.MONGO_URI || 'mongodb://database:27017/weather_data', {
      // useNewUrlParser: true, // not required with modern mongoose
    }),
    WeatherModule,
    UsersModule,
    AuthModule,
    AiModule,
  ],
})
export class AppModule {}
