import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { Weather, WeatherDocument } from './schemas/weather.schema';
import { CreateWeatherDto } from './dto/create-weather.dto';

@Injectable()
export class WeatherService {
  private readonly logger = new Logger(WeatherService.name);

  constructor(
    @InjectModel(Weather.name) private weatherModel: Model<WeatherDocument>,
    private readonly httpService: HttpService,
    private readonly config: ConfigService,
  ) {}

  async create(dto: CreateWeatherDto) {
    const payload = {
      ...dto,
      timestamp: new Date(dto.timestamp),
    };
    return this.weatherModel.create(payload);
  }

  async findAll(filter = {}, options = {}) {
    const { skip = 0, limit = 100, sort = { timestamp: -1 } } = options as any;
    return this.weatherModel
      .find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean();
  }

  async count(filter = {}) {
    return this.weatherModel.countDocuments(filter);
  }

  async findForExport(filter = {}) {
    return this.weatherModel
      .find(filter)
      .sort({ timestamp: 1 })
      .lean()
      .cursor();
  }

  async generateOnDemandInsight() {
    const producerUrl =
      this.config.get('PRODUCER_URL') || 'http://enock-producer:8000';

    try {
      const { data } = await firstValueFrom(
        this.httpService.get(`${producerUrl}/insight?n_points=6`),
      );
      const latestLog = await this.weatherModel
        .findOne()
        .sort({ timestamp: -1 });

      if (latestLog) {
        latestLog.insights = data;
        await latestLog.save();
      }

      return {
        source: 'AI_Producer',
        data: data,
        saved_to_log_id: latestLog ? latestLog._id : null,
      };
    } catch (error) {
      this.logger.error(
        `Failed to fetch insights from producer at ${producerUrl}`,
        error.message,
      );
      throw new ServiceUnavailableException(
        'IA Producer service is unreachable or returned an error',
      );
    }
  }
}