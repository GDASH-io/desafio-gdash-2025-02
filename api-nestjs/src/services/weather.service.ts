import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Weather, WeatherDocument } from '../schemas/weather.schema';
import { CreateWeatherDto, PaginatedResponse } from '../dto/weather.dto';

export interface WeatherInsights {
  summary: string;
  averageTemperature: number;
  averageHumidity: number;
  maxTemperature: number;
  minTemperature: number;
  trend: string;
  comfortScore: number;
  alerts: string[];
  totalRecords: number;
}

@Injectable()
export class WeatherService {
  constructor(
    @InjectModel(Weather.name) private weatherModel: Model<WeatherDocument>,
  ) {}

  async create(createWeatherDto: CreateWeatherDto): Promise<Weather> {
    const createdWeather = new this.weatherModel({
      ...createWeatherDto,
      timestamp: new Date(createWeatherDto.timestamp),
    });
    return createdWeather.save();
  }

  async findAll(limit: number = 100): Promise<Weather[]> {
    return this.weatherModel.find().sort({ timestamp: -1 }).limit(limit).exec();
  }

  async findAllPaginated(
    page: number = 1,
    limit: number = 10,
  ): Promise<PaginatedResponse<Weather>> {
    const validPage = Math.max(1, page);
    const validLimit = Math.min(Math.max(1, limit), 100);
    const skip = (validPage - 1) * validLimit;

    const [data, totalItems] = await Promise.all([
      this.weatherModel
        .find()
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(validLimit)
        .exec(),
      this.weatherModel.countDocuments().exec(),
    ]);

    const totalPages = Math.ceil(totalItems / validLimit);

    return {
      data,
      pagination: {
        currentPage: validPage,
        totalPages,
        totalItems,
        itemsPerPage: validLimit,
        hasNextPage: validPage < totalPages,
        hasPreviousPage: validPage > 1,
      },
    };
  }

  async findRecent(hours: number = 24): Promise<Weather[]> {
    const since = new Date();
    since.setHours(since.getHours() - hours);

    return this.weatherModel
      .find({ timestamp: { $gte: since } })
      .sort({ timestamp: -1 })
      .exec();
  }

  async getLatest(): Promise<Weather | null> {
    return this.weatherModel.findOne().sort({ timestamp: -1 }).exec();
  }

  async generateInsights(): Promise<WeatherInsights> {
    const recentData = await this.findRecent(72);

    if (recentData.length === 0) {
      return {
        summary: 'Nenhum dado disponível',
        averageTemperature: 0,
        averageHumidity: 0,
        maxTemperature: 0,
        minTemperature: 0,
        trend: 'unknown',
        comfortScore: 0,
        alerts: ['Sem dados suficientes'],
        totalRecords: 0,
      };
    }

    const temperatures = recentData.map((d) => d.temperature);
    const humidities = recentData.map((d) => d.humidity);

    const avgTemp =
      temperatures.reduce((a, b) => a + b, 0) / temperatures.length;
    const avgHumidity =
      humidities.reduce((a, b) => a + b, 0) / humidities.length;
    const maxTemp = Math.max(...temperatures);
    const minTemp = Math.min(...temperatures);

    const recentAvg =
      temperatures.slice(0, 10).reduce((a, b) => a + b, 0) /
      Math.min(10, temperatures.length);
    const oldAvg =
      temperatures.slice(-10).reduce((a, b) => a + b, 0) /
      Math.min(10, temperatures.length);

    let trend = 'stable';
    if (recentAvg > oldAvg + 2) trend = 'rising';
    else if (recentAvg < oldAvg - 2) trend = 'falling';

    let comfortScore = 100;
    if (avgTemp < 20 || avgTemp > 26)
      comfortScore -= Math.abs(avgTemp - 23) * 5;
    if (avgHumidity < 40 || avgHumidity > 60)
      comfortScore -= Math.abs(avgHumidity - 50) * 2;
    comfortScore = Math.max(0, Math.min(100, comfortScore));

    const alerts: string[] = [];
    if (maxTemp > 35) alerts.push('Calor extremo detectado');
    if (minTemp < 10) alerts.push('Frio intenso detectado');
    if (avgHumidity > 80) alerts.push('Alta umidade');
    if (avgHumidity < 30) alerts.push('Baixa umidade');
    if (trend === 'rising') alerts.push('Temperaturas em elevação');
    if (trend === 'falling') alerts.push('Temperaturas em queda');

    let weatherCondition = 'agradável';
    if (avgTemp > 30) weatherCondition = 'quente';
    else if (avgTemp < 15) weatherCondition = 'frio';

    const summary = `Nos últimos 3 dias, a temperatura média foi de ${avgTemp.toFixed(1)}°C, 
com umidade média de ${avgHumidity.toFixed(0)}%. Clima ${weatherCondition}. ${trend === 'rising' ? 'Tendência de aumento' : trend === 'falling' ? 'Tendência de queda' : 'Temperatura estável'}.`;

    return {
      summary,
      averageTemperature: Number(avgTemp.toFixed(1)),
      averageHumidity: Number(avgHumidity.toFixed(0)),
      maxTemperature: Number(maxTemp.toFixed(1)),
      minTemperature: Number(minTemp.toFixed(1)),
      trend,
      comfortScore: Number(comfortScore.toFixed(0)),
      alerts,
      totalRecords: recentData.length,
    };
  }
}
