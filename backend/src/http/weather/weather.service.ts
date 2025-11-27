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
