import { Injectable, Logger, Inject } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { firstValueFrom } from 'rxjs';
import { WeatherService } from '../weather/weather.service';

@Injectable()
export class InsightsService {
  private readonly logger = new Logger(InsightsService.name);
  private readonly aiServiceUrl: string;
  private readonly CACHE_TTL = 1800000; // 30 minutos em milissegundos
  private readonly CACHE_KEY = 'insights:latest';

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly weatherService: WeatherService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {
    this.aiServiceUrl =
      this.configService.get<string>('AI_SERVICE_URL') ||
      'http://localhost:8000';
  }

  async generateInsights(forceRefresh: boolean = false, traceId?: string | null) {
    try {
      // Check cache first (unless force refresh)
      if (!forceRefresh) {
        const cached = await this.cacheManager.get(this.CACHE_KEY);
        if (cached) {
          this.logger.debug('Returning cached insights');
          return { ...(cached as any), fromCache: true };
        }
      }

      // Get latest weather data with timeout (reduced to 1 second for faster response)
      let latest: any = null;
      try {
        latest = await Promise.race([
          this.weatherService.getLatest(),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('getLatest timeout after 1 second')), 1000)
          ),
        ]) as any;
      } catch (error: any) {
        this.logger.warn(`Failed to get latest weather data: ${error.message}`);
        // Try to get from cache or return empty insights
        const cached = await this.cacheManager.get('weather:latest');
        if (cached) {
          latest = cached;
          this.logger.debug('Using cached latest weather data');
        } else {
          // Return basic insights immediately without waiting
          return {
            timestamp: new Date().toISOString(),
            insights: [{
              type: 'info',
              title: 'Dados em Carregamento',
              message: 'Aguardando dados climáticos para gerar insights.',
            }],
            summary: 'Aguardando dados climáticos',
          };
        }
      }

      if (!latest) {
        this.logger.warn('No weather data available for insights');
        return {
          timestamp: new Date().toISOString(),
          insights: [],
          summary: 'No weather data available',
        };
      }
      
      this.logger.debug('Generating insights for latest weather data', { 
        temperature: latest.temperature_2m,
        humidity: latest.relative_humidity_2m 
      });

      // Generate basic insights directly (AI service temporarily disabled due to connectivity issues)
      // This ensures the dashboard works immediately with useful insights
      this.logger.debug('Generating basic insights (AI service temporarily disabled)');
      const basicInsights = this.generateBasicInsights(latest);

      // Cache basic insights for 5 minutes
      await this.cacheManager.set(this.CACHE_KEY, basicInsights, 300000);

      return { ...basicInsights, fromCache: false };
    } catch (error: any) {
      this.logger.error(`Error generating insights: ${error.message}`);
      // Always return basic insights if we have weather data (latest is already fetched)
      if (latest) {
        this.logger.warn('Generating basic insights due to error');
        const basicInsights = this.generateBasicInsights(latest);
        // Cache basic insights for 5 minutes
        await this.cacheManager.set(this.CACHE_KEY, basicInsights, 300000).catch(() => {
          // Ignore cache errors
        });
        return { ...basicInsights, fromCache: false };
      }
      // If all else fails, return empty insights
      return {
        timestamp: new Date().toISOString(),
        insights: [],
        summary: 'Unable to generate insights at this time',
      };
    }
  }

  private generateBasicInsights(weatherData: any) {
    const insights = [];

    // Temperature analysis
    if (weatherData.temperature_2m > 30) {
      insights.push({
        type: 'warning',
        title: 'Alta Temperatura',
        message: `Temperatura elevada: ${weatherData.temperature_2m.toFixed(1)}°C. Condições ideais para geração solar.`,
      });
    } else if (weatherData.temperature_2m < 15) {
      insights.push({
        type: 'info',
        title: 'Baixa Temperatura',
        message: `Temperatura baixa: ${weatherData.temperature_2m.toFixed(1)}°C. Cuidado com possíveis geadas.`,
      });
    } else {
      // Temperatura normal - adicionar insight informativo
      insights.push({
        type: 'info',
        title: 'Temperatura Normal',
        message: `Temperatura atual: ${weatherData.temperature_2m.toFixed(1)}°C. Condições climáticas normais.`,
      });
    }

    // Humidity analysis
    if (weatherData.relative_humidity_2m > 80) {
      insights.push({
        type: 'warning',
        title: 'Alta Umidade',
        message: `Umidade alta: ${weatherData.relative_humidity_2m.toFixed(1)}%. Maior chance de precipitação.`,
      });
    } else if (weatherData.relative_humidity_2m < 30) {
      insights.push({
        type: 'info',
        title: 'Baixa Umidade',
        message: `Umidade baixa: ${weatherData.relative_humidity_2m.toFixed(1)}%. Condições secas.`,
      });
    }

    // Precipitation analysis
    if (weatherData.precipitation > 0) {
      insights.push({
        type: 'alert',
        title: 'Precipitação Detectada',
        message: `Precipitação: ${weatherData.precipitation.toFixed(2)}mm. Impacto na geração solar.`,
      });
    }

    // Wind analysis
    if (weatherData.wind_speed_10m > 20) {
      insights.push({
        type: 'warning',
        title: 'Vento Forte',
        message: `Vento forte: ${weatherData.wind_speed_10m.toFixed(1)} km/h.`,
      });
    }

    // Se não houver insights específicos, adicionar um insight geral
    if (insights.length === 0) {
      insights.push({
        type: 'info',
        title: 'Condições Climáticas',
        message: `Temperatura: ${weatherData.temperature_2m.toFixed(1)}°C, Umidade: ${weatherData.relative_humidity_2m.toFixed(1)}%, Vento: ${weatherData.wind_speed_10m.toFixed(1)} km/h.`,
      });
    }

    return {
      timestamp: new Date().toISOString(),
      insights,
      summary: `Análise baseada nos dados mais recentes coletados em ${new Date(weatherData.timestamp).toLocaleString('pt-BR')}`,
    };
  }
}


