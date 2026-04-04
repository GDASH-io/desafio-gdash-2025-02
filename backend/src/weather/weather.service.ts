import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { CreateWeatherLogDto } from './dto/create-weather-log.dto';
import { WeatherInsightsDto } from './dto/weather-insights.dto';
import { WeatherLog, WeatherLogDocument } from './schemas/weather-log.schema';

import { GoogleGenerativeAI } from '@google/generative-ai';
import { Buffer } from 'buffer';

import { ConfigService } from '@nestjs/config';
import * as ExcelJS from 'exceljs';

@Injectable()
export class WeatherService {
  private genAI: GoogleGenerativeAI | null = null;
  private readonly logger = new Logger(WeatherService.name);

  private insightsCache = new Map<
    string,
    { data: WeatherInsightsDto; time: number }
  >();
  private readonly CACHE_TTL = 5 * 60 * 1000;

  constructor(
    @InjectModel(WeatherLog.name)
    private weatherModel: Model<WeatherLogDocument>,
    private configService: ConfigService,
  ) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    if (!apiKey) {
      this.logger.error('GEMINI_API_KEY não encontrada no .env!');
    } else {
      this.logger.log('Chave Gemini carregada com sucesso.');
      this.genAI = new GoogleGenerativeAI(apiKey);
    }
  }

  async create(createWeatherLogDto: CreateWeatherLogDto): Promise<WeatherLog> {
    const createdLog = new this.weatherModel(createWeatherLogDto);
    return createdLog.save();
  }

  async findAll(search?: string): Promise<WeatherLog[]> {
    const filter = {};
    if (search) {
      filter['nodeId'] = { $regex: new RegExp(search, 'i') };
    }
    return this.weatherModel.find(filter).sort({ _id: -1 }).limit(50).exec();
  }

  async generateCsv(): Promise<string> {
    const logs = await this.findAll();
    let csv = 'Data/Hora,Node ID,Temperatura (C),Umidade (%),Vento (km/h)\n';

    logs.forEach((log) => {
      const date = new Date(log.timestamp).toLocaleString('pt-BR');
      csv += `${date},${log.nodeId || 'N/A'},${log.temperature},${log.humidity},${log.wind_speed}\n`;
    });
    return csv;
  }

  async generateXlsx(): Promise<Buffer> {
    const logs = await this.findAll();
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Dados Climáticos');

    worksheet.columns = [
      { header: 'Data/Hora', key: 'timestamp', width: 25 },
      { header: 'Node ID', key: 'nodeId', width: 20 },
      { header: 'Temperatura (°C)', key: 'temperature', width: 15 },
      { header: 'Umidade (%)', key: 'humidity', width: 15 },
      { header: 'Vento (km/h)', key: 'wind_speed', width: 15 },
    ];

    logs.forEach((log) => {
      worksheet.addRow({
        timestamp: new Date(log.timestamp).toLocaleString('pt-BR'),
        nodeId: log.nodeId || 'N/A',
        temperature: log.temperature,
        humidity: log.humidity,
        wind_speed: log.wind_speed,
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  }

  async generateInsights(search?: string): Promise<WeatherInsightsDto> {
    const cacheKey = search ? search.toLowerCase() : 'global';
    const now = Date.now();
    const cached = this.insightsCache.get(cacheKey);

    if (cached && now - cached.time < this.CACHE_TTL) {
      this.logger.log(`Retornando insight do cache para: ${cacheKey}`);
      return cached.data;
    }

    const filter = search
      ? { nodeId: { $regex: new RegExp(search, 'i') } }
      : {};

    const logs = await this.weatherModel
      .find(filter)
      .sort({ _id: -1 })
      .limit(20)
      .exec();

    if (logs.length === 0) {
      return {
        summary: `Awaiting telemetry data for ${search || 'this region'}. No active nodes detected.`,
        trend: 'stable',
        averageTemp: 0,
      };
    }

    const current = logs[0];
    const totalTemp = logs.reduce((acc, log) => acc + log.temperature, 0);
    const avgTemp = parseFloat((totalTemp / logs.length).toFixed(1));
    const locationName = search || 'Global Operations';

    let result: WeatherInsightsDto;

    if (this.genAI) {
      try {
        result = await this.generateGeminiInsights(
          logs,
          current,
          avgTemp,
          locationName,
        );
        this.insightsCache.set(cacheKey, { data: result, time: now });
        return result;
      } catch (error) {
        this.logger.error(
          'Falha na IA (Gemini), usando heurística local.',
          error,
        );
      }
    }

    return this.generateHeuristicInsights(logs, current, avgTemp, locationName);
  }

  private async generateGeminiInsights(
    logs: WeatherLog[],
    current: WeatherLog,
    avgTemp: number,
    locationName: string,
  ): Promise<WeatherInsightsDto> {
    const model = this.genAI!.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `
      Act as a Senior Operations Analyst for an industrial B2B dashboard. 
      Analyze the current telemetry data for the location/node: "${locationName}".
      
      Data context:
      - Current: ${current.temperature}°C, ${current.humidity}% humidity, wind ${current.wind_speed}km/h.
      - Recent Average: ${avgTemp}°C.
      
      Return ONLY a JSON (without markdown or backticks) in this exact format:
      {
        "summary": "A professional, 2-sentence summary of the thermal patterns and operational status.",
        "alert": "A short warning if parameters are critical (e.g., 'High wind threshold exceeded'), or null if everything is stable."
      }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;

    const text = response
      .text()
      .replace(/```json|```/g, '')
      .trim();
    const json = JSON.parse(text);

    let trend: 'up' | 'down' | 'stable' = 'stable';
    if (current.temperature > logs[logs.length - 1].temperature + 0.5)
      trend = 'up';
    else if (current.temperature < logs[logs.length - 1].temperature - 0.5)
      trend = 'down';

    return {
      summary: json.summary,
      trend: trend,
      alert: json.alert || undefined,
      averageTemp: avgTemp,
    };
  }

  private generateHeuristicInsights(
    logs: WeatherLog[],
    current: WeatherLog,
    avgTemp: number,
    locationName: string,
  ): WeatherInsightsDto {
    const previous = logs[logs.length - 1];
    let trend: 'up' | 'down' | 'stable' = 'stable';

    if (current.temperature > previous.temperature + 0.5) trend = 'up';
    else if (current.temperature < previous.temperature - 0.5) trend = 'down';

    let alert: string | undefined = undefined;
    if (current.wind_speed > 20) alert = 'High wind speeds detected.';
    else if (current.temperature > 35) alert = 'Critical thermal levels.';

    return {
      summary: `Node ${locationName} operating with ${current.temperature}°C. Thermal trend is ${trend}. Historical average: ${avgTemp}°C. (Fallback Mode)`,
      trend,
      alert,
      averageTemp: avgTemp,
    };
  }
}
