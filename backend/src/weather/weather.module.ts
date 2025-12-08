import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { WeatherLog, WeatherLogSchema } from './weather.schema'
import { WeatherService } from './weather.service'
import { WeatherController } from './weather.controller'

@Module({
  imports: [MongooseModule.forFeature([{ name: WeatherLog.name, schema: WeatherLogSchema }])],
  controllers: [WeatherController],
  providers: [WeatherService],
})
export class WeatherModule {}

