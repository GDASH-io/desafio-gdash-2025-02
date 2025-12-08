import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { WeatherLog } from './weather-log.schema';
import { Model } from 'mongoose';
import * as XLSX from 'xlsx';
import { createObjectCsvWriter } from 'csv-writer';
import { join } from 'path';
import { promises as fs } from 'fs';

@Injectable()
export class WeatherService {
  constructor(
    @InjectModel(WeatherLog.name)
    private weatherModel: Model<WeatherLog>,
  ) {}

  async create(data) {
    return new this.weatherModel(data).save();
  }

  async findAll() {
    return this.weatherModel.find().sort({ createdAt: -1 }).exec();
  }

  async exportCSV() {
    const records = await this.findAll();

    const filePath = join(__dirname, '../../tmp/weather.csv');
    await fs.mkdir(join(__dirname, '../../tmp'), { recursive: true });

    const csvWriter = createObjectCsvWriter({
      path: filePath,
      header: [
        { id: 'city', title: 'city' },
        { id: 'temperature', title: 'temperature' },
        { id: 'humidity', title: 'humidity' },
        { id: 'windSpeed', title: 'windSpeed' },
        { id: 'condition', title: 'condition' },
        { id: 'rainProbability', title: 'rainProbability' },
        { id: 'createdAt', title: 'createdAt' },
      ],
    });

    const data = records.map((r: any) => ({
      city: r.city,
      temperature: r.temperature,
      humidity: r.humidity,
      windSpeed: r.windSpeed,
      condition: r.condition,
      rainProbability: r.rainProbability ?? 0,
      createdAt: r.createdAt,
    }));

    await csvWriter.writeRecords(data);
    return filePath;
  }

  async exportXLSX() {
    const records = await this.findAll();
    const filePath = join(__dirname, '../../tmp/weather.xlsx');

    await fs.mkdir(join(__dirname, '../../tmp'), { recursive: true });

    const data = records.map((r: any) => ({
      city: r.city,
      temperature: r.temperature,
      humidity: r.humidity,
      windSpeed: r.windSpeed,
      condition: r.condition,
      rainProbability: r.rainProbability ?? 0,
      createdAt: r.createdAt,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Weather');
    XLSX.writeFile(wb, filePath);

    return filePath;
  }

  async getInsights() {
    const records = await this.weatherModel.find().sort({ createdAt: -1 }).limit(24);

    if (records.length === 0) {
      return { summary: 'Sem dados disponíveis ainda.' };
    }

    const avgTemp = records.reduce((a: any, b: any) => a + b.temperature, 0) / records.length;
    const avgHum = records.reduce((a: any, b: any) => a + b.humidity, 0) / records.length;

    let label = 'agradável';
    if (avgTemp >= 30) label = 'calor';
    if (avgTemp <= 15) label = 'frio';

    return {
      avgTemp,
      avgHum,
      label,
      summary: `Temperatura média: ${avgTemp.toFixed(1)}°C, Umidade média: ${avgHum.toFixed(
        1,
      )}%. Sensação geral: ${label}.`,
    };
  }
}
