import { Injectable } from '@nestjs/common';
import { Either, right } from '@/core/either/either';
import { WeatherLog } from '@/domain/weather/entities/weather-log';
import {
  WeatherRepository,
  WeatherFilters,
} from '@/domain/weather/repositories/weather-repository';

interface GetWeatherLogsUseCaseRequest {
  filters?: WeatherFilters;
}

type GetWeatherLogsUseCaseResponse = Either<
  null,
  {
    weatherLogs: WeatherLog[];
  }
>;

@Injectable()
export class GetWeatherLogsUseCase {
  constructor(private weatherRepository: WeatherRepository) {}

  async execute({
    filters,
  }: GetWeatherLogsUseCaseRequest = {}): Promise<GetWeatherLogsUseCaseResponse> {
    const weatherLogs = await this.weatherRepository.findMany(filters);

    return right({
      weatherLogs,
    });
  }
}
