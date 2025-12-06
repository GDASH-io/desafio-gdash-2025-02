import { Injectable } from '@nestjs/common';
import { Either, right } from '@/core/either/either';
import { WeatherLog } from '@/domain/weather/entities/weather-log';
import { WeatherRepository } from '@/domain/weather/repositories/weather-repository';

interface CreateWeatherLogUseCaseRequest {
  location: string;
  latitude: number;
  longitude: number;
  temperature: number;
  humidity: number;
  windSpeed: number;
  weatherCondition: string;
  rainProbability?: number;
  timestamp: Date;
}

type CreateWeatherLogUseCaseResponse = Either<
  null,
  {
    weatherLog: WeatherLog;
  }
>;

@Injectable()
export class CreateWeatherLogUseCase {
  constructor(private weatherRepository: WeatherRepository) {}

  async execute(
    request: CreateWeatherLogUseCaseRequest,
  ): Promise<CreateWeatherLogUseCaseResponse> {
    const weatherLog = WeatherLog.create({
      ...request,
      collectedAt: new Date(),
    });

    await this.weatherRepository.create(weatherLog);

    return right({
      weatherLog,
    });
  }
}
