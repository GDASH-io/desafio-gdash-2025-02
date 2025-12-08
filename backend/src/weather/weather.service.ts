import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Weather, WeatherDocument } from './schemas/weather.schema';
import { CreateWeatherDto } from './dto/create-weather.dto';
import * as ExcelJS from 'exceljs';

@Injectable()
export class WeatherService {
  private readonly logger = new Logger(WeatherService.name);
  private aiService: any; // Will be injected lazily to avoid circular dependency

  constructor(@InjectModel(Weather.name) private weatherModel: Model<WeatherDocument>) {}

  setAiService(aiService: any) {
    this.aiService = aiService;
  }

  async create(dto: CreateWeatherDto) {
    const doc = new this.weatherModel({
      source: dto.source,
      collected_at: new Date(dto.collected_at),
      location: dto.location,
      weather: dto.weather,
    });
    const res = await doc.save();
    
    // Trigger automatic AI insight generation (async, don't wait)
    this.triggerAutoInsight().catch(err => {
      this.logger.warn(`Failed to trigger auto insight: ${err.message}`);
    });

    return res._id;
  }

  private async triggerAutoInsight() {
    if (!this.aiService) {
      return; // AI service not configured yet
    }

    // Check if we have enough new data (e.g., every 10 records)
    const count = await this.weatherModel.countDocuments();
    if (count % 10 === 0) {
      this.logger.log('Triggering automatic AI insight generation...');
      await this.aiService.generateInsight('automatic');
    }
  }

  async findAll(page = 1, size = 50) {
    const skip = (page - 1) * size;
    const items = await this.weatherModel.find().sort({ created_at: -1 }).skip(skip).limit(size).lean();
    return items;
  }

  async exportCsv() {
    const items = await this.weatherModel.find().sort({ created_at: -1 }).lean();
    const header = ['id','source','collected_at','lat','lon','temperature','humidity','wind_speed','condition_code','condition_text','rain_probability','created_at'];
    const rows = items.map(i => [
      i._id,
      i.source,
      i.collected_at?.toISOString?.() || i.collected_at,
      i.location?.lat,
      i.location?.lon,
      i.weather?.temperature,
      i.weather?.humidity,
      i.weather?.wind_speed,
      i.weather?.condition_code,
      i.weather?.condition_text,
      i.weather?.rain_probability,
      i.created_at?.toISOString?.() || i.created_at
    ]);
    const csv = [header.join(',')].concat(rows.map(r => r.map(v => (v === undefined || v === null) ? '' : String(v)).join(','))).join('\n');
    return csv;
  }

  async exportXlsx() {
    const items = await this.weatherModel.find().sort({ created_at: -1 }).lean();
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('weather_logs');

    const header = ['id','source','collected_at','lat','lon','temperature','humidity','wind_speed','condition_code','condition_text','rain_probability','created_at'];
    sheet.addRow(header);

    items.forEach(i => {
      const row = [
        i._id?.toString(),
        i.source,
        i.collected_at?.toISOString?.() || i.collected_at,
        i.location?.lat,
        i.location?.lon,
        i.weather?.temperature,
        i.weather?.humidity,
        i.weather?.wind_speed,
        i.weather?.condition_code,
        i.weather?.condition_text,
        i.weather?.rain_probability,
        i.created_at?.toISOString?.() || i.created_at
      ];
      sheet.addRow(row);
    });

    // Auto width for columns (simple heuristic)
    sheet.columns.forEach(col => {
      let max = 10;
      col.eachCell({ includeEmpty: true }, (cell) => {
        const v = cell.value ? String(cell.value) : '';
        if (v.length > max) max = v.length;
      });
      col.width = Math.min(Math.max(max + 2, 10), 60);
    });

    const buffer = await workbook.xlsx.writeBuffer();
    return buffer;
  }

  async insights(start?: string, end?: string) {
    const match: any = {};
    if (start || end) {
      match.collected_at = {};
      if (start) match.collected_at.$gte = new Date(start);
      if (end) match.collected_at.$lte = new Date(end);
    }

    const pipeline: any[] = [{ $match: match }, { $group: { _id: null, avgTemp: { $avg: '$weather.temperature' }, minTemp: { $min: '$weather.temperature' }, maxTemp: { $max: '$weather.temperature' } } }];
    const res = await this.weatherModel.aggregate(pipeline);
    return res[0] || { avgTemp: null, minTemp: null, maxTemp: null };
  }
}
