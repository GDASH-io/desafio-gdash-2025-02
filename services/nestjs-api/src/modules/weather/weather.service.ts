import {
  Injectable,
  NotFoundException,
  Logger,
  Inject,
} from '@nestjs/common';
import { InjectModel, InjectConnection } from '@nestjs/mongoose';
import { Model, Connection } from 'mongoose';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { WeatherLog, WeatherLogDocument } from './schemas/weather-log.schema';
import { CreateWeatherLogDto } from './dto/create-weather-log.dto';
import { WeatherQueryDto } from './dto/weather-query.dto';
import * as ExcelJS from 'exceljs';
import { createWriteStream } from 'fs';
import * as path from 'path';
import * as createCsvWriter from 'csv-writer';

@Injectable()
export class WeatherService {
  private readonly logger = new Logger(WeatherService.name);

  constructor(
    @InjectModel(WeatherLog.name)
    private weatherLogModel: Model<WeatherLogDocument>,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    @InjectConnection() private connection: Connection,
  ) {}

  async create(createWeatherLogDto: CreateWeatherLogDto): Promise<WeatherLog> {
    try {
      // Parse timestamp
      const timestamp = new Date(createWeatherLogDto.timestamp);
      const collectedAt = createWeatherLogDto.collected_at
        ? new Date(createWeatherLogDto.collected_at)
        : new Date();

      const weatherLog = new this.weatherLogModel({
        ...createWeatherLogDto,
        timestamp,
        collected_at: collectedAt,
      });

      const saved = await weatherLog.save();

      // Invalidate cache
      await this.cacheManager.del('weather:latest');
      await this.cacheManager.del('weather:stats');

      this.logger.log(
        `Weather log created: ${saved._id} at ${saved.timestamp}`,
      );

      return saved;
    } catch (error) {
      this.logger.error(
        `Error creating weather log: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async findAll(query: WeatherQueryDto) {
    this.logger.log('📋 findAll: Iniciando busca de logs...');
    const { page = 1, limit = 20, startDate, endDate, sortBy, sortOrder } =
      query;

    const cacheKey = `weather:list:${JSON.stringify(query)}`;
    const cached = await this.cacheManager.get(cacheKey);
    if (cached) {
      this.logger.log('📋 findAll: Retornando dados do cache');
      return cached;
    }

    const filter: any = {};

    if (startDate || endDate) {
      filter.timestamp = {};
      if (startDate) {
        const start = new Date(startDate);
        filter.timestamp.$gte = start;
        this.logger.log(`📅 Filtro startDate: ${startDate} -> ${start.toISOString()}`);
      }
      if (endDate) {
        const end = new Date(endDate);
        filter.timestamp.$lte = end;
        this.logger.log(`📅 Filtro endDate: ${endDate} -> ${end.toISOString()}`);
      }
      this.logger.log(`📅 Filtro timestamp aplicado: ${JSON.stringify(filter.timestamp)}`);
    }

    const sort: any = {};
    sort[sortBy || 'timestamp'] = sortOrder === 'asc' ? 1 : -1;

    const skip = (page - 1) * limit;

    this.logger.log(`📋 findAll: Executando queries (page=${page}, limit=${limit})...`);
    const startTime = Date.now();
    
    try {
      // Use native MongoDB driver for better performance and timeout control
      this.logger.log('📋 findAll: Executando find() com driver nativo...');
      const collection = this.connection.db.collection('weather_logs');
      
      const data = await Promise.race([
        collection
          .find(filter)
          .sort(sort)
          .skip(skip)
          .limit(limit)
          .maxTimeMS(5000)
          .toArray(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Query timeout')), 6000)),
      ]) as any[];
      
      this.logger.log(`📋 findAll: find() concluído (${data.length} registros)`);
      
      // Use estimatedDocumentCount if no filter (faster), otherwise use countDocuments
      this.logger.log('📋 findAll: Executando count...');
      const total = await Promise.race([
        Object.keys(filter).length === 0
          ? collection.estimatedDocumentCount({ maxTimeMS: 5000 })
          : collection.countDocuments(filter, { maxTimeMS: 5000 }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Count timeout')), 6000)),
      ]) as number;
      
      const duration = Date.now() - startTime;
      this.logger.log(`📋 findAll: Queries concluídas em ${duration}ms (${data.length} registros, total: ${total})`);

      const result = {
        data,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };

      // Cache for 1 minute
      await this.cacheManager.set(cacheKey, result, 60000);
      this.logger.log(`📋 findAll: Resultado cacheado`);

      return result;
    } catch (error: any) {
      const duration = Date.now() - startTime;
      this.logger.error(`❌ findAll: Erro após ${duration}ms: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findOne(id: string): Promise<WeatherLog> {
    // Use native MongoDB driver for better performance
    const collection = this.connection.db.collection('weather_logs');
    const weatherLog = await Promise.race([
      collection.findOne({ _id: id as any }, { maxTimeMS: 5000 }),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Query timeout')), 6000)),
    ]) as any;

    if (!weatherLog) {
      throw new NotFoundException(`Weather log with ID ${id} not found`);
    }

    return weatherLog as WeatherLog;
  }

  async getLatest(): Promise<WeatherLog | null> {
    const startTime = Date.now();
    this.logger.log('🔍 getLatest: Iniciando busca do último registro...');
    
    try {
      const cacheKey = 'weather:latest';
      const cached = await this.cacheManager.get<WeatherLog>(cacheKey);
      if (cached) {
        const duration = Date.now() - startTime;
        this.logger.log(`🔍 getLatest: Retornando dados do cache (${duration}ms)`);
        return cached;
      }

      // Use native MongoDB driver for better performance
      this.logger.log('🔍 getLatest: Executando query no MongoDB...');
      const collection = this.connection.db.collection('weather_logs');
      // Usar findOne com sort e limit para melhor performance
      const latest = await Promise.race([
        collection
          .find({})
          .sort({ timestamp: -1 })
          .limit(1)
          .maxTimeMS(2000)
          .toArray()
          .then(results => results[0] || null),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Query timeout after 3s')), 3000)
        ),
      ]) as any;

      const duration = Date.now() - startTime;
      
      if (latest) {
        this.logger.log(`✅ getLatest: Registro encontrado em ${duration}ms`);
        // Cache for 5 minutes
        await this.cacheManager.set(cacheKey, latest, 300000).catch((err) => {
          this.logger.warn(`⚠️ getLatest: Erro ao cachear: ${err.message}`);
        });
        return latest as WeatherLog;
      } else {
        this.logger.warn(`⚠️ getLatest: Nenhum registro encontrado após ${duration}ms`);
        return null;
      }
    } catch (error: any) {
      const duration = Date.now() - startTime;
      this.logger.error(`❌ getLatest: Erro após ${duration}ms: ${error.message}`);
      // Return null instead of throwing to avoid breaking the frontend
      return null;
    }
  }

  async getStats() {
    this.logger.log('📊 getStats: Iniciando busca de estatísticas...');
    const cacheKey = 'weather:stats';
    const cached = await this.cacheManager.get(cacheKey);
    if (cached) {
      this.logger.log('📊 getStats: Retornando dados do cache');
      return cached;
    }

    this.logger.log('📊 getStats: Executando queries no MongoDB...');
    const startTime = Date.now();
    
    try {
      // Use native MongoDB driver for better performance and timeout control
      const collection = this.connection.db.collection('weather_logs');
      
      this.logger.log('📊 getStats: Executando estimatedDocumentCount...');
      const total = await Promise.race([
        collection.estimatedDocumentCount({ maxTimeMS: 5000 }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Count timeout')), 6000)),
      ]) as number;
      this.logger.log(`📊 getStats: estimatedDocumentCount concluído: ${total} documentos`);
      
      this.logger.log('📊 getStats: Executando findOne (latest)...');
      const latest = await Promise.race([
        collection.findOne({}, { sort: { timestamp: -1 }, maxTimeMS: 5000 }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Latest timeout')), 6000)),
      ]) as any;
      this.logger.log(`📊 getStats: findOne (latest) concluído`);
      
      this.logger.log('📊 getStats: Executando findOne (oldest)...');
      const oldest = await Promise.race([
        collection.findOne({}, { sort: { timestamp: 1 }, maxTimeMS: 5000 }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Oldest timeout')), 6000)),
      ]) as any;
      this.logger.log(`📊 getStats: findOne (oldest) concluído`);
      
      this.logger.log('📊 getStats: Executando aggregate (avgTemp)...');
      const avgTemp = await Promise.race([
        collection.aggregate([
          { $group: { _id: null, avg: { $avg: '$temperature_2m' } } },
        ], { maxTimeMS: 5000 }).toArray(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('AvgTemp timeout')), 6000)),
      ]) as any[];
      this.logger.log(`📊 getStats: aggregate (avgTemp) concluído`);
      
      this.logger.log('📊 getStats: Executando aggregate (avgHumidity)...');
      const avgHumidity = await Promise.race([
        collection.aggregate([
          { $group: { _id: null, avg: { $avg: '$relative_humidity_2m' } } },
        ], { maxTimeMS: 5000 }).toArray(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('AvgHumidity timeout')), 6000)),
      ]) as any[];
      this.logger.log(`📊 getStats: aggregate (avgHumidity) concluído`);
      
      const duration = Date.now() - startTime;
      this.logger.log(`📊 getStats: Todas as queries concluídas em ${duration}ms`);

      const stats = {
        total,
        latest: latest ? latest.timestamp : null,
        oldest: oldest ? oldest.timestamp : null,
        averageTemperature: avgTemp[0]?.avg || 0,
        averageHumidity: avgHumidity[0]?.avg || 0,
      };

      // Cache for 5 minutes
      await this.cacheManager.set(cacheKey, stats, 300000);
      this.logger.log(`📊 getStats: Estatísticas calculadas e cache atualizado`);

      return stats;
    } catch (error: any) {
      const duration = Date.now() - startTime;
      this.logger.error(`❌ getStats: Erro após ${duration}ms: ${error.message}`, error.stack);
      throw error;
    }
  }

  async exportToCSV(query: WeatherQueryDto): Promise<string> {
    const filter: any = {};

    if (query.startDate || query.endDate) {
      filter.timestamp = {};
      if (query.startDate) {
        const start = new Date(query.startDate);
        filter.timestamp.$gte = start;
        this.logger.log(`📥 Export CSV - Filtro startDate: ${query.startDate} -> ${start.toISOString()}`);
      }
      if (query.endDate) {
        const end = new Date(query.endDate);
        filter.timestamp.$lte = end;
        this.logger.log(`📥 Export CSV - Filtro endDate: ${query.endDate} -> ${end.toISOString()}`);
      }
    }

    this.logger.log(`📥 Export CSV - Buscando dados com filtro: ${JSON.stringify(filter)}`);
    // Usar driver nativo para melhor performance
    const collection = this.connection.db.collection('weather_logs');
    const data = await collection.find(filter).sort({ timestamp: -1 }).maxTimeMS(30000).toArray();
    this.logger.log(`📥 Export CSV - Encontrados ${data.length} registros`);

    const filename = `weather-export-${Date.now()}.csv`;
    const filepath = path.join(process.cwd(), 'temp', filename);

    // Ensure temp directory exists
    const fs = require('fs');
    if (!fs.existsSync(path.join(process.cwd(), 'temp'))) {
      fs.mkdirSync(path.join(process.cwd(), 'temp'), { recursive: true });
    }

    const writer = createCsvWriter.createObjectCsvWriter({
      path: filepath,
      header: [
        { id: 'timestamp', title: 'Timestamp' },
        { id: 'temperature_2m', title: 'Temperature (°C)' },
        { id: 'relative_humidity_2m', title: 'Humidity (%)' },
        { id: 'wind_speed_10m', title: 'Wind Speed (km/h)' },
        { id: 'precipitation', title: 'Precipitation (mm)' },
        { id: 'cloud_cover', title: 'Cloud Cover (%)' },
        { id: 'weather_code', title: 'Weather Code' },
      ],
    });

    await writer.writeRecords(
      data.map((item) => ({
        timestamp: item.timestamp instanceof Date 
          ? item.timestamp.toISOString() 
          : new Date(item.timestamp).toISOString(),
        temperature_2m: item.temperature_2m || 0,
        relative_humidity_2m: item.relative_humidity_2m || 0,
        wind_speed_10m: item.wind_speed_10m || 0,
        precipitation: item.precipitation || 0,
        cloud_cover: item.cloud_cover || 0,
        weather_code: item.weather_code || 0,
      })),
    );

    return filepath;
  }

  async exportToXLSX(query: WeatherQueryDto): Promise<string> {
    const filter: any = {};

    if (query.startDate || query.endDate) {
      filter.timestamp = {};
      if (query.startDate) {
        const start = new Date(query.startDate);
        filter.timestamp.$gte = start;
        this.logger.log(`📥 Export XLSX - Filtro startDate: ${query.startDate} -> ${start.toISOString()}`);
      }
      if (query.endDate) {
        const end = new Date(query.endDate);
        filter.timestamp.$lte = end;
        this.logger.log(`📥 Export XLSX - Filtro endDate: ${query.endDate} -> ${end.toISOString()}`);
      }
    }

    this.logger.log(`📥 Export XLSX - Buscando dados com filtro: ${JSON.stringify(filter)}`);
    // Usar driver nativo para melhor performance
    const collection = this.connection.db.collection('weather_logs');
    const data = await collection.find(filter).sort({ timestamp: -1 }).maxTimeMS(30000).toArray();
    this.logger.log(`📥 Export XLSX - Encontrados ${data.length} registros`);

    const filename = `weather-export-${Date.now()}.xlsx`;
    const filepath = path.join(process.cwd(), 'temp', filename);

    // Ensure temp directory exists
    const fs = require('fs');
    if (!fs.existsSync(path.join(process.cwd(), 'temp'))) {
      fs.mkdirSync(path.join(process.cwd(), 'temp'), { recursive: true });
    }

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Weather Data');

    // Define columns
    worksheet.columns = [
      { header: 'Timestamp', key: 'timestamp', width: 25 },
      { header: 'Temperature (°C)', key: 'temperature_2m', width: 18 },
      { header: 'Humidity (%)', key: 'relative_humidity_2m', width: 15 },
      { header: 'Wind Speed (km/h)', key: 'wind_speed_10m', width: 18 },
      { header: 'Precipitation (mm)', key: 'precipitation', width: 20 },
      { header: 'Cloud Cover (%)', key: 'cloud_cover', width: 16 },
      { header: 'Weather Code', key: 'weather_code', width: 15 },
      { header: 'Pressure (hPa)', key: 'pressure_msl', width: 16 },
    ];

    // Style header row
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' },
    };

    // Add data
    data.forEach((item) => {
      worksheet.addRow({
        timestamp: item.timestamp instanceof Date 
          ? item.timestamp 
          : new Date(item.timestamp),
        temperature_2m: item.temperature_2m || 0,
        relative_humidity_2m: item.relative_humidity_2m || 0,
        wind_speed_10m: item.wind_speed_10m || 0,
        precipitation: item.precipitation || 0,
        cloud_cover: item.cloud_cover || 0,
        weather_code: item.weather_code || 0,
        pressure_msl: item.pressure_msl || null,
      });
    });

    await workbook.xlsx.writeFile(filepath);

    return filepath;
  }
}

