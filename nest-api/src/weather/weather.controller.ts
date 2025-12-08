import {
  Body,
  Controller,
  Post,
  Query,
  Get,
  Logger,
  UsePipes,
  ValidationPipe,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { WeatherService } from './weather.service';
import { WeatherDto } from './dto/weather.dto';

@Controller('api/weather')
export class WeatherController {
  private readonly logger = new Logger(WeatherController.name);

  constructor(private readonly service: WeatherService) {
    this.logger.log('✓ WeatherController inicializado');
  }


  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async ingest(@Body() data: WeatherDto) {
    this.logger.log(`[POST /api/weather] Recebendo payload [lat: ${data.latitude}, lon: ${data.longitude}]`);
    
    try {
      const result = await this.service.ingest(data);
      this.logger.log(`✓ Payload processado com sucesso [ID: ${result.id}]`);
      return result;
    } catch (error) {
      this.logger.error(`✗ Erro ao processar payload: ${error.message}`);
      throw error;
    }
  }

 
  @Get('logs')
  async getLogs() {
    this.logger.log('[GET /api/weather/logs] Buscando logs');
    
    try {
      const logs = await this.service.getLogs();
      this.logger.log(`✓ ${logs.length} logs retornados`);
      return logs;
    } catch (error) {
      this.logger.error(`✗ Erro ao buscar logs: ${error.message}`);
      throw error;
    }
  }


   @Get('insights')
  async getInsights(
    @Query('days', new DefaultValuePipe(3), ParseIntPipe) days: number,
  ) {
    this.logger.log(`[GET /api/weather/insights] Solicitado para ${days} dias`);
    
    try {
      const limitedDays = Math.min(Math.max(1, days), 30);
      
      if (limitedDays !== days) {
        this.logger.warn(`Dias ajustado de ${days} para ${limitedDays}`);
      }
      
      const insights = await this.service.getInsights(limitedDays);
      this.logger.log(`✓ Insights gerados para ${limitedDays} dias`);
      return insights;
    } catch (error) {
      this.logger.error(`✗ Erro ao gerar insights: ${error.message}`);
      throw error;
    }
  }

  @Get('today')
  async getToday() {
    this.logger.log('[GET /api/weather/today] Buscando dados de hoje');
    
    try {
      const data = await this.service.getToday();
      this.logger.log('✓ Dados de hoje retornados');
      return data;
    } catch (error) {
      this.logger.error(`✗ Erro ao buscar dados de hoje: ${error.message}`);
      throw error;
    }
  }

  @Get('daily-agg')
  async getDailyAgg() {
    this.logger.log('[GET /api/weather/daily-agg] Buscando agregação diária');
    
    try {
      const data = await this.service.getDailyAggregated();
      this.logger.log(`✓ Dados agregados retornados [${data.date.length} dias]`);
      return data;
    } catch (error) {
      this.logger.error(`✗ Erro na agregação diária: ${error.message}`);
      throw error;
    }
  }

  @Get()
  async getAll() {
    this.logger.log('[GET /api/weather] Buscando todos os registros');
    
    try {
      const records = await this.service.getAll();
      this.logger.log(`✓ ${records.length} registros retornados`);
      return records;
    } catch (error) {
      this.logger.error(`✗ Erro ao buscar registros: ${error.message}`);
      throw error;
    }
  }

  @Get('day')
  async getDay(@Query('date') date: string) {
    this.logger.log(`[GET /api/weather/day] Data solicitada: ${date}`);
    
    if (!date) {
      this.logger.warn('✗ Parâmetro date não fornecido');
      throw new Error('Parâmetro date é obrigatório');
    }
    
    try {
      const data = await this.service.getByDay(date);
      this.logger.log(`✓ Dados do dia ${date} retornados`);
      return data;
    } catch (error) {
      this.logger.error(`✗ Erro ao buscar dia ${date}: ${error.message}`);
      throw error;
    }
  }

  @Get('hour')
  async getHour(@Query('datetime') datetime: string) {
    this.logger.log(`[GET /api/weather/hour] Horário solicitado: ${datetime}`);
    
    if (!datetime) {
      this.logger.warn('✗ Parâmetro datetime não fornecido');
      throw new Error('Parâmetro datetime é obrigatório');
    }
    
    try {
      const data = await this.service.getByHour(datetime);
      this.logger.log(`✓ Dados da hora ${datetime} retornados`);
      return data;
    } catch (error) {
      this.logger.error(`✗ Erro ao buscar hora ${datetime}: ${error.message}`);
      throw error;
    }
  }

  @Get('health')
  health() {
    this.logger.debug('[GET /api/weather/health] Health check');
    return {
      status: 'ok',
      service: 'weather-api',
      timestamp: new Date().toISOString(),
    };
  }
}