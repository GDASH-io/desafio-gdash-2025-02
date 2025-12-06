import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  WeatherRepository,
  WeatherFilters,
} from '@/domain/weather/repositories/weather-repository';
import { WeatherLog } from '@/domain/weather/entities/weather-log';
import {
  WeatherLogSchema,
  WeatherLogDocument,
} from '@/infra/database/mongoose/schemas/weather-log.schema';
import { WeatherLogMapper } from '@/infra/database/mongoose/mappers/weather-log-mapper';

@Injectable()
export class MongooseWeatherRepository implements WeatherRepository {
  constructor(
    @InjectModel(WeatherLogSchema.name)
    private weatherLogModel: Model<WeatherLogDocument>,
  ) {}

  async create(weatherLog: WeatherLog): Promise<void> {
    const data = WeatherLogMapper.toPersistence(weatherLog);
    await this.weatherLogModel.create(data);
  }

  async findById(id: string): Promise<WeatherLog | null> {
    const weatherLog = await this.weatherLogModel.findById(id);

    if (!weatherLog) {
      return null;
    }

    return WeatherLogMapper.toDomain(weatherLog);
  }

  async findMany(filters?: WeatherFilters): Promise<WeatherLog[]> {
    const query: any = {};

    if (filters?.location) {
      query.location = filters.location;
    }

    if (filters?.startDate || filters?.endDate) {
      query.timestamp = {};

      if (filters.startDate) {
        query.timestamp.$gte = filters.startDate;
      }

      if (filters.endDate) {
        query.timestamp.$lte = filters.endDate;
      }
    }

    const weatherLogs = await this.weatherLogModel
      .find(query)
      .sort({ timestamp: -1 });

    return weatherLogs.map((log) => WeatherLogMapper.toDomain(log));
  }

  async findRecent(limit: number): Promise<WeatherLog[]> {
    const weatherLogs = await this.weatherLogModel
      .find()
      .sort({ timestamp: -1 })
      .limit(limit);

    return weatherLogs.map((log) => WeatherLogMapper.toDomain(log));
  }

  async delete(id: string): Promise<void> {
    await this.weatherLogModel.findByIdAndDelete(id);
  }

  async count(): Promise<number> {
    return this.weatherLogModel.countDocuments();
  }
}
