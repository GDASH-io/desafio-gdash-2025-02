import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { WeatherLog, WeatherLogDocument } from './schemas/weather-log.schema';
import { Model } from 'mongoose';
import { Parser } from 'json2csv';
import { GetWeatherDto } from './get-weather.dto';
import ExcelJS from 'exceljs';
import { create } from 'domain';
import { async, first } from 'rxjs';
import axios from 'axios';
import { response } from 'express';

@Injectable()
export class WeatherService {
  constructor(
    @InjectModel(WeatherLog.name)
    private weatherModel: Model<WeatherLogDocument>,
  ) {}

  async getWeather(filter: GetWeatherDto): Promise<WeatherLog[]> {
    const query: any = {};

    if (filter.city) query.city = filter.city;
    if (filter.startTimestamp || filter.endTimestamp) query.timestamp = {};
    if (filter.startTimestamp) query.timestamp.$gte = filter.startTimestamp;
    if (filter.endTimestamp) query.timestamp.$lte = filter.endTimestamp;

    return this.weatherModel.find(query).exec();
  }

  async exportCsv() {
    const data = await this.weatherModel.find().lean();
    const fields = [
      'city',
      'timestamp',
      'temperature',
      'humidity',
      'wind_speed',
      'condition',
      'icon',
    ];
    const parser = new Parser({ fields });
    const csv = parser.parse(data);
    return csv;
  }

  async exportXlsx() {
    const data = await this.weatherModel.find().lean();
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Weather Logs');

    sheet.columns = [
      { header: 'City', key: 'city', width: 20 },
      { header: 'Timestamp', key: 'timestamp', width: 15 },
      { header: 'Temperature', key: 'temperature', width: 15 },
      { header: 'Sensation', key: 'sensation', width: 15 },
      { header: 'Humidity', key: 'humidity', width: 10 },
      { header: 'Wind Speed', key: 'wind_speed', width: 10 },
      { header: 'Condition', key: 'condition', width: 20 },
      { header: 'Icon', key: 'icon', width: 10 },
    ];

    data.forEach((d) => sheet.addRow(d));

    const buffer = await workbook.xlsx.writeBuffer();
    return buffer;
  }

  async generateInsights(city?: string) {
    const lmStudioURL = process.env.LMSTUDIO_URL ?? '';
    const model = process.env.MODEL;
    const query = city ? { city } : {};
    const data = await this.weatherModel.find(query).lean();
    const first = data[0];

    if (data.length === 0) return { message: 'Sem dados para gerar insights' };

    // Exemplo de cálculo simples:

    const weathers = {
      city: city || 'Todas as cidades',
      temperature: first.temperature,
      sensation: first.sensation,
      humidity: first.humidity,
      wind_speed: first.windSpeed,
      condition: first.condition,
    };

    const prompt = `
            ${JSON.stringify(weathers, null, 2)}
          Você é um especialista em meteorologia.
    Com base nesses dados climáticos, gere INSIGHTS claros, alertas e possíveis cenários:
     `;

    interface LmStudioResponse {
      choices?: { message?: { content?: string } }[];
    }

    const response = await axios.post<LmStudioResponse>(
      lmStudioURL,
      {
        model: model,
        messages: [
          {
            role: 'system',
            content:
              'Você é um analista de clima especialista em gerar insights meteorológicos.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 300,
      },

      {
        headers: {
          'Content-Type': 'application/json',
        },
      },
    );
    console.log(response.data);
    return response.data.choices?.[0]?.message?.content ?? '';
  }

  async create(data: any) {
    const createLog = new this.weatherModel(data);
    return createLog.save();
  }
}
