import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { WeatherLog, WeatherLogDocument } from './schemas/weather-log.schema';
import { CreateWeatherLogDto } from './dto/create-weather-log.dto';
import { stringify } from 'csv-stringify/sync';
import * as ExcelJS from 'exceljs';
import { AiInsightsService } from './services/ai-insights.service';

@Injectable()
export class WeatherService {
  constructor(
    @InjectModel(WeatherLog.name)
    private weatherLogModel: Model<WeatherLogDocument>,
    private aiInsightsService: AiInsightsService,
  ) {}

  async create(createWeatherLogDto: CreateWeatherLogDto): Promise<WeatherLog> {
    const createdLog = new this.weatherLogModel(createWeatherLogDto);
    return createdLog.save();
  }

  async findAll(page: number = 1, limit: number = 10): Promise<{
    data: WeatherLog[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.weatherLogModel
        .find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.weatherLogModel.countDocuments().exec(),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<WeatherLog> {
    return this.weatherLogModel.findById(id).exec();
  }

  async exportToCSV(): Promise<string> {
    const logs = await this.weatherLogModel.find().sort({ createdAt: -1 }).exec();
    
    const records = logs.map((log) => ({
      temperature: log.temperature,
      humidity: log.humidity,
      windSpeed: log.windSpeed,
      weatherCode: log.weatherCode,
      condition: log.condition || '',
      rain: log.rain,
      timestamp: log.timestamp,
      createdAt: log.createdAt.toISOString(),
    }));

    return stringify(records, {
      header: true,
      columns: [
        'temperature',
        'humidity',
        'windSpeed',
        'weatherCode',
        'condition',
        'rain',
        'timestamp',
        'createdAt',
      ],
    });
  }

  async exportToXLSX(): Promise<Buffer> {
    const logs = await this.weatherLogModel.find().sort({ createdAt: -1 }).exec();
    
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Weather Logs');

    // Cabeçalhos
    worksheet.columns = [
      { header: 'Temperature', key: 'temperature', width: 15 },
      { header: 'Humidity', key: 'humidity', width: 15 },
      { header: 'Wind Speed', key: 'windSpeed', width: 15 },
      { header: 'Weather Code', key: 'weatherCode', width: 15 },
      { header: 'Condition', key: 'condition', width: 40 },
      { header: 'Rain', key: 'rain', width: 15 },
      { header: 'Timestamp', key: 'timestamp', width: 25 },
      { header: 'Created At', key: 'createdAt', width: 25 },
    ];

    // Estilizar cabeçalho
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' },
    };

    // Adicionar dados
    logs.forEach((log) => {
      worksheet.addRow({
        temperature: log.temperature,
        humidity: log.humidity,
        windSpeed: log.windSpeed,
        weatherCode: log.weatherCode,
        condition: log.condition || '',
        rain: log.rain,
        timestamp: log.timestamp,
        createdAt: log.createdAt.toISOString(),
      });
    });

    // Gerar buffer
    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  }

  async generateInsights(): Promise<any> {
    const logs = await this.weatherLogModel.find().sort({ createdAt: -1 }).limit(100).exec();
    
    if (logs.length === 0) {
      return {
        message: 'Não há dados suficientes para gerar insights',
        data: null,
      };
    }

    // Análises básicas
    const temperatures = logs.map((log) => {
      const temp = parseFloat(log.temperature.replace(/[^\d.-]/g, ''));
      return isNaN(temp) ? null : temp;
    }).filter((t) => t !== null) as number[];

    const humidities = logs.map((log) => {
      const hum = parseFloat(log.humidity.replace(/[^\d.-]/g, ''));
      return isNaN(hum) ? null : hum;
    }).filter((h) => h !== null) as number[];

    const conditions = logs.reduce((acc, log) => {
      const condition = log.condition || 'Unknown';
      acc[condition] = (acc[condition] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const avgTemp = temperatures.length > 0
      ? temperatures.reduce((a, b) => a + b, 0) / temperatures.length
      : 0;
    const avgHumidity = humidities.length > 0
      ? humidities.reduce((a, b) => a + b, 0) / humidities.length
      : 0;
    const maxTemp = temperatures.length > 0 ? Math.max(...temperatures) : 0;
    const minTemp = temperatures.length > 0 ? Math.min(...temperatures) : 0;

    const mostCommonCondition = Object.entries(conditions).reduce((a, b) =>
      conditions[a[0]] > conditions[b[0]] ? a : b,
    )[0];

    // Gera recomendações usando IA
    const recommendations = await this.aiInsightsService.generateInsights({
      temperatures,
      humidities,
      conditions,
      avgTemp,
      avgHumidity,
      maxTemp,
      minTemp,
      mostCommonCondition,
      totalRecords: logs.length,
      dateRange: {
        from: logs[logs.length - 1]?.createdAt?.toISOString() || '',
        to: logs[0]?.createdAt?.toISOString() || '',
      },
    });

    return {
      summary: {
        totalRecords: logs.length,
        dateRange: {
          from: logs[logs.length - 1]?.createdAt,
          to: logs[0]?.createdAt,
        },
      },
      temperature: {
        average: avgTemp.toFixed(2),
        maximum: maxTemp.toFixed(2),
        minimum: minTemp.toFixed(2),
      },
      humidity: {
        average: avgHumidity.toFixed(2),
      },
      conditions: {
        distribution: conditions,
        mostCommon: mostCommonCondition,
      },
      recommendations,
    };
  }
}

