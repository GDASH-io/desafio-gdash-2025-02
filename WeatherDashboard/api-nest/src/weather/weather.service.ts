import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';
import { Weather } from './schemas/weatherSchema';
import { CreateWeatherDto } from './dto/createWeather.dto';
import { ExportService, WeatherExportRow } from 'src/export/export.service';

export interface PaginatedWeather {
    weatherEntries: Weather[];
    totalEntries: number;
    totalPages: number;
    page: number;
    limit: number;
}

interface WeatherFilter {
    location?: string;
    dateFrom?: string;
    dateTo?: string;
    minTemp?: number;
    maxTemp?: number;
}

@Injectable()
export class WeatherService {
    constructor(
        @InjectModel(Weather.name) private weatherModel: Model<Weather>,
        private readonly exportService: ExportService,
    ) {}

    async create(data: CreateWeatherDto): Promise<Weather> {
        const createdWeather = new this.weatherModel(data);
        return createdWeather.save();
    }

    async findAll(
        page: number = 1,
        limit: number = 10,
        filters?: WeatherFilter,
    ): Promise<PaginatedWeather> {
        const query: FilterQuery<Weather> = {};

        if (filters) {
            let { location, dateFrom, dateTo, minTemp, maxTemp } = filters;

            if (minTemp != null && maxTemp != null && maxTemp < minTemp) {
                throw new BadRequestException(
                    'The minimum temperature cannot be greater than the maximum temperature.',
                );
            }

            if (dateFrom || dateTo) {
                const hasFrom = !!dateFrom;
                const hasTo = !!dateTo;

                if (hasFrom && hasTo) {
                    const fromDate = new Date(dateFrom!);
                    const toDate = new Date(dateTo!);
                    if (toDate < fromDate) {
                        dateTo = dateFrom;
                    }
                }

                const range: { $gte?: Date; $lte?: Date } = {};

                if (dateFrom) {
                    range.$gte = new Date(`${dateFrom}T00:00:00.000Z`);
                }
                if (dateTo) {
                    range.$lte = new Date(`${dateTo}T23:59:59.999Z`);
                }

                if (range.$gte || range.$lte) {
                    query.date = range;
                }
            }

            if (minTemp != null) {
                query.temperature = query.temperature || {};
                query.temperature.$gte = minTemp;
            }

            if (maxTemp != null) {
                query.temperature = query.temperature || {};
                query.temperature.$lt = maxTemp + 0.9;
            }

            if (location) {
                query.location = { $regex: location, $options: 'i' };
            }
        }

        const [weatherEntries, totalEntries] = await Promise.all([
            this.weatherModel
                .find(query)
                .skip((page - 1) * limit)
                .limit(limit)
                .sort({ date: -1 })
                .exec(),
            this.weatherModel.countDocuments(query).exec(),
        ]);

        const totalPages = Math.ceil(totalEntries / limit) || 1;

        return { weatherEntries, totalEntries, totalPages, page, limit };
    }

    async findOne(id: string): Promise<Weather> {
        const weather = await this.weatherModel.findById(id).exec();
        if (!weather) {
            throw new NotFoundException(`Weather with id ${id} not found`);
        }
        return weather;
    }

    async findAllByLocation(location: string): Promise<Weather[]> {
        const query: FilterQuery<Weather> = {
            location: { $regex: location, $options: 'i' },
        };
        return this.weatherModel.find(query).exec();
    }

    async exportToCsv(): Promise<string> {
        const weatherEntries = await this.weatherModel.find().exec();
        const rows = weatherEntries.map(e => this.mapToExportRow(e));
        return this.exportService.toWeatherCsv(rows);
    }

    async exportToXlsx(): Promise<Buffer> {
        const weatherEntries = await this.weatherModel.find().exec();
        const rows = weatherEntries.map(e => this.mapToExportRow(e));
        return this.exportService.toWeatherXlsx(rows);
    }

    private mapToExportRow(entry: Weather): WeatherExportRow {
        return {
            location: entry.location,
            date: entry.date.toISOString(),
            temperature: entry.temperature,
            humidity: entry.humidity,
            rain: entry.rain,
            rainProbability: entry.rainProbability,
            windSpeed: entry.windSpeed,
            clouds: entry.clouds,
        };
    }
}