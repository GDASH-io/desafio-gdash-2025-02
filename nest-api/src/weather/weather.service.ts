import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Weather, WeatherDocument } from './weather.schema';
import { WeatherDto } from './dto/weather.dto';

@Injectable()
export class WeatherService {
  private readonly logger = new Logger(WeatherService.name);

  constructor(
    @InjectModel(Weather.name)
    private readonly weatherModel: Model<WeatherDocument>,
  ) {
    this.logger.log('✓ WeatherService inicializado');
  }

  private toFloat(value: any, decimals = 2): number | null {
    try {
      if (value === null || value === undefined) return null;
      const num = Number(value);
      if (isNaN(num)) return null;
      return Number(num.toFixed(decimals));
    } catch (error) {
      this.logger.warn(`Erro ao converter valor para float: ${value}`);
      return null;
    }
  }

  private normalizeArray(arr: any[]): (number | null)[] {
    if (!Array.isArray(arr)) {
      this.logger.warn('Tentativa de normalizar valor que não é array');
      return [];
    }
    return arr.map((v) => this.toFloat(v));
  }

  private normalizeCurrent(current: any) {
    if (!current) {
      this.logger.warn('Dados current ausentes');
      return null;
    }
    return {
      time: current.time ?? null,
      temperature_2m: this.toFloat(current.temperature_2m),
      relative_humidity_2m: this.toFloat(current.relative_humidity_2m),
      apparent_temperature: this.toFloat(current.apparent_temperature),
      wind_speed_10m: this.toFloat(current.wind_speed_10m),
      rain: this.toFloat(current.rain),
    };
  }

  private normalizeHourly(hourly: any) {
    if (!hourly) {
      this.logger.warn('Dados hourly ausentes');
      return null;
    }
    return {
      date: hourly.date ?? [],
      temperature_2m: this.normalizeArray(hourly.temperature_2m ?? []),
      relative_humidity_2m: this.normalizeArray(hourly.relative_humidity_2m ?? []),
      apparent_temperature: this.normalizeArray(hourly.apparent_temperature ?? []),
      rain: this.normalizeArray(hourly.rain ?? []),
      precipitation_probability: this.normalizeArray(hourly.precipitation_probability ?? []),
      dew_point_2m: this.normalizeArray(hourly.dew_point_2m ?? []),
      surface_pressure: this.normalizeArray(hourly.surface_pressure ?? []),
      wind_speed_10m: this.normalizeArray(hourly.wind_speed_10m ?? []),
      wind_speed_80m: this.normalizeArray(hourly.wind_speed_80m ?? []),
      cloud_cover_high: this.normalizeArray(hourly.cloud_cover_high ?? []),
    };
  }

  private classifySimpleDay(
    maxTemp: number | null,
    minTemp: number | null,
    rain: number,
    humidity: number | null
  ): string {
    if (rain === 0) return 'Dia seco e estável';
    if (rain < 5) return 'Chuva leve, pouca instabilidade';
    if (rain < 20) return 'Dia chuvoso, risco de instabilidade moderada';
    return 'Dia muito chuvoso, alta instabilidade atmosférica';
  }

  private normalizeDaily(daily: any) {
    if (!daily) {
      this.logger.warn('Dados daily ausentes');
      return null;
    }
    return {
      date: daily.date ?? [],
      temperature_2m_max: this.normalizeArray(daily.temperature_2m_max ?? []),
      temperature_2m_min: this.normalizeArray(daily.temperature_2m_min ?? []),
      apparent_temperature_min: this.normalizeArray(daily.apparent_temperature_min ?? []),
      apparent_temperature_max: this.normalizeArray(daily.apparent_temperature_max ?? []),
      wind_speed_10m_max: this.normalizeArray(daily.wind_speed_10m_max ?? []),
    };
  }

  private normalizeTimestamp(data: WeatherDto): Date {
    try {
      const raw = data.timestamp || data.current?.time;
      if (!raw) {
        this.logger.warn('Timestamp ausente, usando data atual');
        return new Date();
      }
      const iso = raw.replace(' ', 'T');
      const final = iso.endsWith('Z') ? iso : iso + 'Z';
      const parsed = new Date(final);
      if (isNaN(parsed.getTime())) {
        this.logger.warn(`Timestamp inválido: ${raw}, usando data atual`);
        return new Date();
      }
      return parsed;
    } catch (error) {
      this.logger.error(`Erro ao normalizar timestamp: ${error.message}`);
      return new Date();
    }
  }

  private calcAverage(values: (number | null)[]): number | null {
    try {
      const valid = values.filter((v) => v !== null) as number[];
      if (valid.length === 0) return null;
      const sum = valid.reduce((acc, val) => acc + val, 0);
      return this.toFloat(sum / valid.length);
    } catch (error) {
      this.logger.warn(`Erro ao calcular média: ${error.message}`);
      return null;
    }
  }

 
  private detectTrend(values: (number | null)[]): 'subindo' | 'caindo' | 'estável' {
    try {
      const valid = values.filter((v) => v !== null) as number[];
      if (valid.length < 2) return 'estável';

      const n = valid.length;
      const sumX = (n * (n - 1)) / 2;
      const sumY = valid.reduce((acc, val) => acc + val, 0);
      const sumXY = valid.reduce((acc, val, i) => acc + i * val, 0);
      const sumX2 = (n * (n - 1) * (2 * n - 1)) / 6;

      const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);

      if (slope > 0.1) return 'subindo';
      if (slope < -0.1) return 'caindo';
      return 'estável';
    } catch (error) {
      this.logger.warn(`Erro ao detectar tendência: ${error.message}`);
      return 'estável';
    }
  }

 
  private calcComfortScore(temp: number, humidity: number, rain: number): number {
    try {
      let score = 100;

      temp = temp || 22;
      humidity = humidity || 50;
      rain = rain || 0;

      if (temp < 15) score -= (15 - temp) * 2;
      else if (temp < 18) score -= (18 - temp) * 1;

      if (temp > 30) score -= (temp - 30) * 2;
      else if (temp > 26) score -= (temp - 26) * 1;

      if (humidity < 35) score -= (35 - humidity) * 0.8;
      else if (humidity < 40) score -= (40 - humidity) * 0.4;

      if (humidity > 80) score -= (humidity - 80) * 0.8;
      else if (humidity > 70) score -= (humidity - 70) * 0.4;

      if (rain > 0) {
        if (rain > 10) score -= 30; 
        else if (rain > 5) score -= 20; 
        else if (rain > 2) score -= 10; 
        else if (rain > 0.5) score -= 5; 
        else score -= 2; 
      }

      return Math.max(0, Math.min(100, Math.round(score)));
    } catch (error) {
      this.logger.warn(`Erro ao calcular pontuação de conforto: ${error.message}`);
      return 50;
    }
  }


  private classifyDay(
    avgTemp: number,
    maxTemp: number,
    minTemp: number,
    avgHumidity: number,
    totalRain: number,
  ): string {
    try {
      avgTemp = avgTemp || 22;
      maxTemp = maxTemp || avgTemp + 5;
      minTemp = minTemp || avgTemp - 5;
      avgHumidity = avgHumidity || 50;
      totalRain = totalRain || 0;

      if (totalRain > 30) return 'Muito Chuvoso';
      if (totalRain > 15) return 'Chuvoso';
      if (totalRain > 5) return 'Parcialmente Chuvoso';

      if (maxTemp >= 35) return 'Muito Quente';
      if (maxTemp >= 30) return 'Quente';

      if (minTemp <= 5) return 'Muito Frio';
      if (minTemp <= 10) return 'Frio';

      if (avgTemp >= 20 && avgTemp <= 26 && avgHumidity >= 40 && avgHumidity <= 60) {
        return 'Agradável';
      }

      if (avgHumidity > 75) return 'Úmido';
      if (avgHumidity < 35) return 'Seco';

      return 'Moderado';
    } catch (error) {
      this.logger.warn(`Erro ao classificar dia: ${error.message}`);
      return 'Indeterminado';
    }
  }

  private generateAlerts(
    maxTemp: number,
    minTemp: number,
    avgHumidity: number,
    totalRain: number,
    maxWind: number,
  ): string[] {
    const alerts: string[] = [];

    try {
      if (maxTemp >= 35) alerts.push('⚠️ Alerta de Calor Extremo');
      else if (maxTemp >= 32) alerts.push('🌡️ Temperaturas Elevadas');

      if (minTemp <= 5) alerts.push('❄️ Alerta de Frio Intenso');
      else if (minTemp <= 12) alerts.push('🧊 Temperaturas Baixas');

      if (totalRain > 50) alerts.push('🌧️ Alerta de Chuva Intensa');
      else if (totalRain > 20) alerts.push('🌧️ Chuva Forte');
      else if (totalRain > 10) alerts.push('☔ Chuva Moderada');

      if (avgHumidity > 85) alerts.push('💧 Umidade Muito Alta');
      else if (avgHumidity < 30) alerts.push('🏜️ Ar Muito Seco');

      if (maxWind > 50) alerts.push('💨 Ventos Fortes');

      if (alerts.length === 0) alerts.push('✅ Condições Normais');
    } catch (error) {
      this.logger.warn(`Erro ao gerar alertas: ${error.message}`);
      alerts.push('⚠️ Erro na análise de alertas');
    }

    return alerts;
  }

  private getWindDescription(speed: number | null): string {
    try {
      if (speed === null || speed === undefined) return 'Sem dados';

      const speedValue = Number(speed);
      if (isNaN(speedValue)) return 'Dados inválidos';

      if (speedValue < 5) return 'Calmo';
      if (speedValue < 15) return 'Moderado';
      if (speedValue < 25) return 'Ventoso';
      if (speedValue < 35) return 'Muito Ventoso';
      return 'Tempestuoso';
    } catch (error) {
      this.logger.warn(`Erro ao descrever vento: ${error.message}`);
      return 'Sem descrição';
    }
  }

  private getRainDescription(rainfall: number | null): string {
    try {
      if (rainfall === null || rainfall === undefined) return 'Sem dados';

      const rainValue = Number(rainfall);
      if (isNaN(rainValue)) return 'Dados inválidos';

      if (rainValue === 0) return 'Sem chuva';
      if (rainValue < 2.5) return 'Chuvisco';
      if (rainValue < 7.6) return 'Chuva leve';
      if (rainValue < 50) return 'Chuva moderada';
      if (rainValue < 100) return 'Chuva forte';
      return 'Chuva muito forte';
    } catch (error) {
      this.logger.warn(`Erro ao descrever chuva: ${error.message}`);
      return 'Sem descrição';
    }
  }

  private generateSummary(insights: any): string {
    try {
      const { period, temperature, humidity, rain, wind, classification, trend, comfort, alerts } = insights;

      let summary = `📊 **Resumo Meteorológico - ${period.description}**\n\n`;

      summary += `🌡️ **Temperatura**: Média de ${temperature.avg?.toFixed(1) || 'N/A'}°C, `;
      summary += `variando entre ${temperature.min?.toFixed(1) || 'N/A'}°C e ${temperature.max?.toFixed(1) || 'N/A'}°C. `;
      summary += `Tendência **${trend.temperature}**.\n\n`;

      summary += `💧 **Umidade**: Média de ${humidity.avg?.toFixed(0) || 'N/A'}%, `;
      summary += `variando entre ${humidity.min?.toFixed(0) || 'N/A'}% e ${humidity.max?.toFixed(0) || 'N/A'}%. `;
      summary += `Tendência **${trend.humidity}**.\n\n`;

      const windDesc = this.getWindDescription(wind.avg);
      summary += `💨 **Vento**: Média de ${wind.avg?.toFixed(1) || 'N/A'} km/h - ${windDesc}.\n\n`;

      const safeRainTotal = Math.min(rain.total || 0, 100);

      if (safeRainTotal > 0) {
        const rainDesc = this.getRainDescription(safeRainTotal);
        summary += `🌧️ **Precipitação**: Total de ${safeRainTotal.toFixed(1)}mm registrados no período `;
        summary += `(média de ${rain.avg?.toFixed(1) || '0.0'}mm/h).\n\n`;
      } else {
        summary += `☀️ **Sem registro de chuvas** no período.\n\n`;
      }

      summary += `📋 **Classificação**: Período classificado como **${classification.toUpperCase()}**.\n\n`;
      summary += `😊 **Índice de Conforto**: ${comfort.score}/100 - **${comfort.label}**.\n\n`;

      const cleanAlerts = alerts.map((alert: string) =>
        alert.replace(/[^\w\s\u00C0-\u00FF!?:;.,\-()]/gi, '').trim()
      );

      if (cleanAlerts.length > 0 && !cleanAlerts.includes('Condições Normais')) {
        summary += `⚠️ **Alertas Ativos**:\n${cleanAlerts.map((a: string) => `  • ${a}`).join('\n')}`;
      }

      return summary;
    } catch (error) {
      this.logger.error(`Erro ao gerar resumo: ${error.message}`);
      return 'Não foi possível gerar o resumo das condições meteorológicas.';
    }
  }

  async getInsights(days: number = 3) {
    try {
      this.logger.log(`Gerando insights simplificados para os últimos ${days} dias`);

      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - (days - 1));
      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(23, 59, 59, 999);

      const records = await this.weatherModel
        .find({ timestamp: { $gte: startDate, $lte: endDate } })
        .lean();

      if (!records || records.length === 0) {
        throw new NotFoundException('Nenhum dado disponível no período');
      }

      const daysMap: Record<
        string,
        {
          temps: number[]; 
          humidity: number[]; 
          hourRainMap: Map<string, number[]>; 
        }
      > = {};

      for (const rec of records) {
        if (!rec.hourly || !Array.isArray(rec.hourly.date)) continue;

        const dates: string[] = rec.hourly.date;
        const temps: any[] = rec.hourly.temperature_2m || [];
        const hums: any[] = rec.hourly.relative_humidity_2m || [];
        const rains: any[] = rec.hourly.rain || [];

        for (let i = 0; i < dates.length; i++) {
          const dtRaw = dates[i];
          if (!dtRaw) continue;

          const day = dtRaw.includes('T') ? dtRaw.split('T')[0] : dtRaw.split(' ')[0];
          if (!daysMap[day]) {
            daysMap[day] = { temps: [], humidity: [], hourRainMap: new Map() };
          }

          const t = temps[i] === null || temps[i] === undefined ? NaN : Number(temps[i]);
          const h = hums[i] === null || hums[i] === undefined ? NaN : Number(hums[i]);
          if (!isNaN(t)) daysMap[day].temps.push(t);
          if (!isNaN(h)) daysMap[day].humidity.push(h);

          const hourKey = dtRaw; 
          let r = rains[i] === null || rains[i] === undefined ? NaN : Number(rains[i]);
          if (isNaN(r)) r = 0;
          if (r < 0) r = 0;
          if (r > 10000) {
            this.logger.warn(`Leitura de chuva descartada (extremo) em ${dtRaw}: ${r}`);
            r = 0;
          }

          if (!daysMap[day].hourRainMap.has(hourKey)) daysMap[day].hourRainMap.set(hourKey, []);
          daysMap[day].hourRainMap.get(hourKey)!.push(r);
        }
      }

      const dailyBreakdown = Object.keys(daysMap)
        .sort()
        .map((day) => {
          const bucket = daysMap[day];

          const maxTemp = bucket.temps.length ? Math.max(...bucket.temps) : null;
          const minTemp = bucket.temps.length ? Math.min(...bucket.temps) : null;

          const avgHumidity =
            bucket.humidity.length
              ? Number((bucket.humidity.reduce((a, b) => a + b, 0) / bucket.humidity.length).toFixed(2))
              : null;

          const hourEntries = Array.from(bucket.hourRainMap.entries())
            .map(([dt, arr]) => {
              const maxVal = arr.length ? Math.max(...arr.map((v) => (isNaN(v) ? 0 : v))) : 0;
              return { dt, val: Number(maxVal) };
            })
            .sort((a, b) => (a.dt < b.dt ? -1 : a.dt > b.dt ? 1 : 0));

          if (hourEntries.length === 0) {
            return {
              date: day,
              maxTemp: maxTemp !== null ? this.toFloat(maxTemp) : null,
              minTemp: minTemp !== null ? this.toFloat(minTemp) : null,
              totalRain: 0,
              avgHumidity,
              summary: this.classifySimpleDay(maxTemp, minTemp, 0, avgHumidity),
            };
          }

          const vals = hourEntries.map((h) => h.val);
          let nonDec = true;
          for (let i = 1; i < vals.length; i++) {
            if (vals[i] < vals[i - 1]) {
              nonDec = false;
              break;
            }
          }
          const totalIncrease = vals[vals.length - 1] - vals[0];
          const isLikelyCumulative = nonDec && totalIncrease > 0.01;

          let totalRain = 0;
          if (isLikelyCumulative) {
            for (let i = 1; i < vals.length; i++) {
              const diff = vals[i] - vals[i - 1];
              totalRain += diff > 0 ? diff : 0;
            }
          } else {
            totalRain = vals.reduce((a, b) => a + (isNaN(b) ? 0 : b), 0);
          }

          if (totalRain > 1000) {
            this.logger.warn(`Total de chuva muito alto em ${day}: ${totalRain} mm. Aplicando clamp.`);
            totalRain = Number((totalRain * 0.5).toFixed(2)); 
          }

          totalRain = Number(totalRain.toFixed(2));

          return {
            date: day,
            maxTemp: maxTemp !== null ? this.toFloat(maxTemp) : null,
            minTemp: minTemp !== null ? this.toFloat(minTemp) : null,
            totalRain,
            avgHumidity,
            summary: this.classifySimpleDay(maxTemp, minTemp, totalRain, avgHumidity),
          };
        });

      const periodTotalRain = dailyBreakdown.reduce((s, d) => s + (d.totalRain || 0), 0);
      const avgPeriodTemp = (() => {
        const temps = dailyBreakdown.flatMap((d) => [d.maxTemp, d.minTemp].filter((v) => v !== null)) as number[];
        return temps.length ? Number((temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(2)) : null;
      })();

      const summary = `Período ${startDate.toISOString().split('T')[0]} → ${endDate.toISOString().split('T')[0]} — chuva total ${periodTotalRain.toFixed(
        2,
      )} mm; temperatura média aproximada: ${avgPeriodTemp ?? 'N/A'}°C.`;

      return {
        period: {
          days,
          start: startDate.toISOString().split('T')[0],
          end: endDate.toISOString().split('T')[0],
        },
        daily: dailyBreakdown,
        summary,
        generatedAt: new Date().toISOString(),
      };
    } catch (err) {
      this.logger.error(`Erro ao gerar insights simplificados: ${err?.message ?? err}`);
      throw new InternalServerErrorException('Erro ao gerar insights');
    }
  }

  async ingest(data: WeatherDto) {
    try {
      this.logger.log(
        `Ingerindo dados meteorológicos [lat: ${data.latitude}, lon: ${data.longitude}]`,
      );

      if (!data.current || !data.hourly || !data.daily) {
        throw new BadRequestException('Payload incompleto: faltam dados current, hourly ou daily');
      }

      const weatherData = {
        timestamp: this.normalizeTimestamp(data),
        latitude: this.toFloat(data.latitude),
        longitude: this.toFloat(data.longitude),
        current: this.normalizeCurrent(data.current),
        hourly: this.normalizeHourly(data.hourly),
        daily: this.normalizeDaily(data.daily),
      };

      const created = await this.weatherModel.create(weatherData);
      this.logger.log(`✓ Dados armazenados com sucesso [ID: ${created._id}]`);

      return {
        status: 'stored',
        id: created._id,
        timestamp: created.timestamp,
      };
    } catch (error) {
      this.logger.error(`Falha ao ingerir payload: ${error.message}`, error.stack);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException({
        status: 'error',
        message: 'Erro ao armazenar dados meteorológicos',
        detail: error.message,
      });
    }
  }

  async getLogs() {
    try {
      this.logger.log('Buscando últimos 50 registros');
      const logs = await this.weatherModel
        .find()
        .sort({ createdAt: -1 })
        .limit(50)
        .select('-__v')
        .lean();

      this.logger.log(`✓ ${logs.length} registros retornados`);
      return logs;
    } catch (error) {
      this.logger.error(`Erro ao buscar logs: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Erro ao buscar logs');
    }
  }


  async getToday() {
    try {
      const now = new Date();
      const today = now.toISOString().split('T')[0];
      const currentHour = now.getHours();

      this.logger.log(`Buscando dados de hoje: ${today}, hora: ${currentHour}:00`);

      const currentHourStr = `${today} ${currentHour.toString().padStart(2, '0')}:00:00`;

      const record = await this.weatherModel
        .findOne({
          'hourly.date': {
            $regex: `^${today}`,
          },
        })
        .lean();

      if (!record) {
        this.logger.warn(`Nenhum registro encontrado para ${today}`);
        throw new NotFoundException('Nenhum dado climático encontrado para hoje');
      }

      let currentIndex = record.hourly.date.findIndex((d: string) => d === currentHourStr);
      if (currentIndex === -1) {
        const availableHours = record.hourly.date
          .map((d: string, idx: number) => ({ d, idx }))
          .filter(({ d }) => d <= currentHourStr);
        currentIndex = availableHours.length > 0 ? availableHours[availableHours.length - 1].idx : 0;
        this.logger.log(`Hora exata não encontrada, usando índice: ${currentIndex}`);
      }

      const todayIndices = record.hourly.date
        .map((d: string, index: number) => ({ d, index }))
        .filter((o) => o.d.startsWith(today))
        .map((o) => o.index);

      if (todayIndices.length === 0) {
        throw new NotFoundException('Nenhum dado horário encontrado para hoje');
      }

      const getSlice = (arr: any[]) => todayIndices.map((i) => arr[i] ?? null);

      const temps = getSlice(record.hourly.temperature_2m);
      const validTemps = temps.filter((t) => t !== null);

      if (validTemps.length === 0) {
        throw new NotFoundException('Dados de temperatura não disponíveis');
      }

      const humidity = getSlice(record.hourly.relative_humidity_2m);
      const apparent = getSlice(record.hourly.apparent_temperature);
      const rain = getSlice(record.hourly.rain);
      const wind = getSlice(record.hourly.wind_speed_10m);

      const max = Math.max(...validTemps);
      const min = Math.min(...validTemps);

      const raw = {
        timestamp: record.timestamp,
        latitude: record.latitude,
        longitude: record.longitude,
        current: {
          time: record.hourly.date[currentIndex],
          temperature_2m: record.hourly.temperature_2m[currentIndex],
          relative_humidity_2m: record.hourly.relative_humidity_2m[currentIndex],
          apparent_temperature: record.hourly.apparent_temperature[currentIndex],
          wind_speed_10m: record.hourly.wind_speed_10m[currentIndex],
          rain: record.hourly.rain[currentIndex],
        },
        hourly: {
          date: getSlice(record.hourly.date),
          temperature_2m: temps,
          relative_humidity_2m: humidity,
          apparent_temperature: apparent,
          rain: rain,
          precipitation_probability: getSlice(record.hourly.precipitation_probability ?? []),
          dew_point_2m: getSlice(record.hourly.dew_point_2m ?? []),
          surface_pressure: getSlice(record.hourly.surface_pressure ?? []),
          wind_speed_10m: wind,
          wind_speed_80m: getSlice(record.hourly.wind_speed_80m ?? []),
          cloud_cover_high: getSlice(record.hourly.cloud_cover_high ?? []),
        },
        daily: {
          date: [today],
          temperature_2m_max: [max],
          temperature_2m_min: [min],
          apparent_temperature_max: [Math.max(...apparent.filter((a) => a !== null))],
          apparent_temperature_min: [Math.min(...apparent.filter((a) => a !== null))],
          wind_speed_10m_max: [Math.max(...wind.filter((w) => w !== null))],
        },
      };

      this.logger.log(`✓ Dados de hoje retornados [${todayIndices.length} horas]`);

      return {
        timestamp: raw.timestamp,
        latitude: this.toFloat(raw.latitude),
        longitude: this.toFloat(raw.longitude),
        current: this.normalizeCurrent(raw.current),
        hourly: this.normalizeHourly(raw.hourly),
        daily: this.normalizeDaily(raw.daily),
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Erro ao buscar dados de hoje: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Erro ao processar dados de hoje');
    }
  }

  async getDailyAggregated() {
    try {
      this.logger.log('Agregando dados diários');
      const records = await this.weatherModel.find().sort({ timestamp: 1 }).lean();
      const days: Record<string, { max: number; min: number }> = {};
      let processedCount = 0;

      for (const r of records) {
        if (!r.daily?.date?.[0]) continue;
        const rawDate = r.daily.date[0];

        if (typeof rawDate !== 'string') {
          this.logger.warn(`Data inválida encontrada: ${rawDate}`);
          continue;
        }

        const normalized = rawDate.split('T')[0];
        const max = this.toFloat(r.daily.temperature_2m_max?.[0]);
        const min = this.toFloat(r.daily.temperature_2m_min?.[0]);

        if (max === null || min === null) {
          this.logger.warn(`Temperaturas inválidas para data ${normalized}`);
          continue;
        }

        if (!days[normalized]) {
          days[normalized] = { max, min };
        } else {
          days[normalized].max = Math.max(days[normalized].max, max);
          days[normalized].min = Math.min(days[normalized].min, min);
        }
        processedCount++;
      }

      const sortedDates = Object.keys(days).sort();
      this.logger.log(`✓ Dados agregados: ${sortedDates.length} dias únicos de ${processedCount} registros`);

      return {
        date: sortedDates,
        temperature_2m_max: sortedDates.map((d) => days[d].max),
        temperature_2m_min: sortedDates.map((d) => days[d].min),
      };
    } catch (error) {
      this.logger.error(`Erro ao agregar dados diários: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Erro ao processar dados agregados');
    }
  }

  async getAll() {
    try {
      this.logger.log('Buscando todos os registros');
      const records = await this.weatherModel
        .find()
        .sort({ createdAt: -1 })
        .select('-__v')
        .lean();

      this.logger.log(`✓ ${records.length} registros retornados`);
      return records;
    } catch (error) {
      this.logger.error(`Erro ao buscar todos os registros: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Erro ao buscar registros');
    }
  }

  async getByDay(date: string) {
    try {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        throw new BadRequestException('Formato de data inválido. Use YYYY-MM-DD');
      }

      this.logger.log(`Buscando dados para o dia: ${date}`);

      const record = await this.weatherModel
        .findOne({ 'daily.date': date })
        .sort({ createdAt: -1 })
        .lean();

      if (!record) {
        this.logger.warn(`Nenhum registro encontrado para ${date}`);
        throw new NotFoundException(`Nenhum dado encontrado para a data ${date}`);
      }

      this.logger.log(`✓ Dados encontrados para ${date}`);

      return {
        date,
        daily: this.normalizeDaily(record.daily),
        current: this.normalizeCurrent(record.current),
        hourly: this.normalizeHourly(record.hourly),
      };
    } catch (error) {
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Erro ao buscar dados do dia: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Erro ao buscar dados do dia');
    }
  }

  async getByHour(datetime: string) {
    try {
      if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(datetime)) {
        throw new BadRequestException('Formato inválido. Use YYYY-MM-DD HH:MM:SS');
      }

      this.logger.log(`Buscando dados para: ${datetime}`);

      const record = await this.weatherModel
        .findOne({ 'hourly.date': datetime })
        .sort({ createdAt: -1 })
        .lean();

      if (!record) {
        this.logger.warn(`Nenhum registro encontrado para ${datetime}`);
        throw new NotFoundException(`Nenhum dado encontrado para ${datetime}`);
      }

      const idx = record.hourly.date.indexOf(datetime);
      if (idx === -1) {
        throw new NotFoundException(`Horário ${datetime} não encontrado nos dados`);
      }

      this.logger.log(`✓ Dados encontrados para ${datetime}`);

      return {
        datetime,
        temperature: this.toFloat(record.hourly.temperature_2m[idx]),
        humidity: this.toFloat(record.hourly.relative_humidity_2m[idx]),
        apparent: this.toFloat(record.hourly.apparent_temperature[idx]),
        rain: this.toFloat(record.hourly.rain[idx]),
      };
    } catch (error) {
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Erro ao buscar dados da hora: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Erro ao buscar dados da hora');
    }
  }
}