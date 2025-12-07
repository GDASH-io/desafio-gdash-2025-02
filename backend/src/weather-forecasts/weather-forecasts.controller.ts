import {
    Controller,
    Get,
    Post,
    Body,
    Param,
    Delete,
    HttpCode,
    HttpStatus,
    UseGuards,
    BadRequestException,
    Res,
} from "@nestjs/common";

import { WeatherForecastsService } from "./weather-forecasts.service";
import { CreateWeatherForecastDto } from "./dto/create-weather.dto";
import { AuthGuard } from "src/auth/auth.guard";
import type { Response } from "express";

@Controller("weather")
export class WeatherForecastsController {
    constructor(
        private readonly weatherForecastsService: WeatherForecastsService,
    ) {}

    @Post()
    @HttpCode(HttpStatus.CREATED)
    create(@Body() createWeatherDto: CreateWeatherForecastDto) {
        return this.weatherForecastsService.create(createWeatherDto);
    }

    @UseGuards(AuthGuard)
    @HttpCode(HttpStatus.OK)
    @Get("latest")
    findLatest() {
        return this.weatherForecastsService.findLatest();
    }

    @UseGuards(AuthGuard)
    @HttpCode(HttpStatus.OK)
    @Get("insights/:_id")
    getInsights(@Param() params: any) {
        return this.weatherForecastsService.getInsights(params._id);
    }

    @UseGuards(AuthGuard)
    @Delete(":id")
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(@Param("id") id: string) {
        return this.weatherForecastsService.remove(id);
    }

    @UseGuards(AuthGuard)
    @Get("exports/:extension")
    async getFile(
        @Param("extension") extension: "json" | "xlsx" | "csv", 
        @Res() res: Response,
    ) {
        const weather = await this.weatherForecastsService.findAll();
        switch (extension) {
            case "json":
                this.weatherForecastsService.exportToJson(weather, res)
                break;
            case "xlsx":
                this.weatherForecastsService.exportToXlsx(weather, res)
                break;
            case "csv":
                this.weatherForecastsService.exportToCsv(weather, res)
                break;
            default:
                throw new BadRequestException(`Invalid ${extension} extension`)
        }
    }
}
