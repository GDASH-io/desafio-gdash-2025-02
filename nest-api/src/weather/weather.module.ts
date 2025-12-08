import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Weather, WeatherSchema } from "./weather.schema";
import { WeatherController } from "./weather.controller";
import { WeatherService } from "./weather.service";
import { ExcelService } from "./excel.service";
import { ExcelController } from "./excel.controller";
import { HttpModule } from "@nestjs/axios";

@Module({
  imports: [
    HttpModule,
    MongooseModule.forFeature([
      { name: Weather.name, schema: WeatherSchema }
    ]),
  ],
  controllers: [WeatherController, ExcelController],
  providers: [WeatherService, ExcelService],
  exports: [WeatherService],
})
export class WeatherModule {}