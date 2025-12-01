import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Weather } from 'src/database/schemas/weather.schema';
import { WeatherDTO } from '../dto/weather.dto';
import * as ExcelJS from 'exceljs';

@Injectable()
export class WeatherService {
  constructor(
    @InjectModel(Weather.name) private weatherModel: Model<Weather>,
  ) {}

  async create(data: WeatherDTO) {
    const created = new this.weatherModel(data);
    return created.save();
  }

  async findAll() {
    return this.weatherModel.find().sort({ created_at: -1 });
  }

  async findAllLimited(limit: number) {
    return this.weatherModel.find().sort({ created_at: -1 }).limit(limit);
  }

  async findLatest() {
    return this.weatherModel.findOne().sort({ created_at: -1 }).exec();
  }

  async getLast7DaysSummary() {
    // get sunday of current week
    const now = new Date();
    const dayOfWeek = now.getDay();
    const sunday = new Date(now);
    sunday.setHours(0, 0, 0, 0);
    sunday.setDate(now.getDate() - dayOfWeek);

    const fullWeek: { day: string }[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(sunday);
      d.setDate(sunday.getDate() + i);

      fullWeek.push({
        day: d.toISOString().split('T')[0], // YYYY-MM-DD
      });
    }

    const weekData: {
      day: string;
      avgTemperature: number;
      avgHumidity: number;
      avgWindSpeed: number;
      avgPrecipitation: number;
      avgRainProbability: number;
    }[] = await this.weatherModel.aggregate([
      {
        $match: {
          created_at: { $gte: sunday },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$created_at' },
          },
          avgTemperature: { $avg: '$temperature' },
          avgHumidity: { $avg: '$humidity' },
          avgWindSpeed: { $avg: '$wind_speed' },
          avgPrecipitation: { $avg: '$precipitation_mm' },
          avgRainProbability: { $avg: '$rain_probability' },
        },
      },
      {
        $sort: { _id: 1 },
      },
      {
        $limit: 7,
      },
      {
        $project: {
          _id: 0,
          day: '$_id',
          avgTemperature: 1,
          avgHumidity: 1,
          avgWindSpeed: 1,

          avgPrecipitation: 1,
          avgRainProbability: 1,
        },
      },
    ]);

    const merged = fullWeek.map((d) => {
      const found = weekData.find((w) => w.day === d.day);

      return {
        day: d.day,
        avgTemperature: found?.avgTemperature ?? null,
        avgHumidity: found?.avgHumidity ?? null,
        avgWindSpeed: found?.avgWindSpeed ?? null,
        avgPrecipitation: found?.avgPrecipitation ?? null,
        avgRainProbability: found?.avgRainProbability ?? null,
      };
    });

    return merged;
  }

  async exportCSV() {
    const data = await this.findAll();

    const header = [
      'temperature',
      'humidity',
      'wind_speed',
      'condition',
      'weather_code',
      'precipitation_mm',
      'rain_probability',
      'source',
      'created_at',
    ];

    const rows = data.map((item) =>
      [
        item.temperature,
        item.humidity,
        item.wind_speed,
        item.condition,
        item.weather_code,
        item.precipitation_mm ?? '',
        item.rain_probability ?? '',
        item.source,
        item.created_at.toISOString(),
      ].join(','),
    );

    return [header.join(','), ...rows].join('\n');
  }

  async exportXLSX() {
    const data = await this.findAll();

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Weather Logs');

    sheet.columns = [
      { header: 'Temperature', key: 'temperature' },
      { header: 'Humidity', key: 'humidity' },
      { header: 'Wind Speed', key: 'wind_speed' },
      { header: 'Condition', key: 'condition' },
      { header: 'Weather Code', key: 'weather_code' },
      { header: 'Precipitation (mm)', key: 'precipitation_mm' },
      { header: 'Rain Probability (%)', key: 'rain_probability' },
      { header: 'Source', key: 'source' },
      { header: 'Created At', key: 'created_at' },
    ];

    data.forEach((row) => {
      sheet.addRow({
        ...row.toObject(),
        created_at: row.created_at.toISOString(),
      });
    });

    return workbook.xlsx.writeBuffer();
  }
}
