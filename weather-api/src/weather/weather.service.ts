import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { WeatherLog } from './weather.schema';
import * as ExcelJS from 'exceljs';
import OpenAI from "openai";


@Injectable()
export class WeatherService {

  constructor(
    @InjectModel('WeatherLog')
    private readonly weatherModel: Model<WeatherLog>,
  ) {}

  async create(data: any) {
    const created = new this.weatherModel({
      temperature: data.temperature,
      feels_like: data.feels_like,
      humidity: data.humidity,
      precipitation: data.precipitation,
      rain: data.rain,
      condition: data.condition,
      weather_code: data.weather_code,
      cloud_cover: data.cloud_cover,
      pressure: data.pressure,
      wind_speed: data.wind_speed,
      wind_direction: data.wind_direction,
      wind_gust: data.wind_gust,
      rain_probability: data.rain_probability,
    });

    return created.save();
  }

  async findAll() {
    return this.weatherModel.find().sort({ createdAt: -1 }).exec();
  }

  async exportToCsv(): Promise<string> {
    const logs = await this.weatherModel.find().lean();

    if (logs.length === 0) {
      return 'No data available';
    }

    const header = Object.keys(logs[0]).filter(k => k !== '__v').join(',');

    const rows = logs.map(item => {
      const clean: Record<string, any> = { ...item };
      delete (clean as any)['__v'];
      return Object.values(clean).join(',');
    });

    return [header, ...rows].join('\n');
  }

   async exportToXlsx(): Promise<Buffer> {
    const logs = await this.weatherModel.find().lean();

    if (logs.length === 0) {
      throw new Error('No data available');
    }

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Weather Logs');

    const first = { ...logs[0] };
    delete (first as any).__v;

    const header = Object.keys(first);

    sheet.addRow(header);

    logs.forEach(log => {
      const clean = { ...log };
      delete (clean as any).__v;

      sheet.addRow(Object.values(clean));
    });

    const buf = await workbook.xlsx.writeBuffer();
  
    return Buffer.isBuffer(buf) ? buf : Buffer.from(buf as ArrayBuffer);
  }

   private openai = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
  });
}

