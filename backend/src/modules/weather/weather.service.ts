import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Weather, WeatherDocument } from './schemas/weather.schema';
import { CreateWeatherDto } from './dto/create-weather.dto';

@Injectable()
export class WeatherService {
  constructor(@InjectModel(Weather.name) private weatherModel: Model<WeatherDocument>) {}

  async create(dto: CreateWeatherDto) {
    const payload = {
      ...dto,
      timestamp: new Date(dto.timestamp),
    };
    return this.weatherModel.create(payload);
  }

  async findAll(filter = {}, options = {}) {
    const { skip = 0, limit = 100, sort = { timestamp: -1 } } = options as any;
    return this.weatherModel.find(filter).sort(sort).skip(skip).limit(limit).lean();
  }

  async count(filter = {}) {
    return this.weatherModel.countDocuments(filter);
  }

  async findForExport(filter = {}) {
    // return a cursor or array depending on size
    return this.weatherModel.find(filter).sort({ timestamp: 1 }).lean().cursor();
  }
}
