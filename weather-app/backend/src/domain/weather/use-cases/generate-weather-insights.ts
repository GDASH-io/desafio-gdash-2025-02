import { Injectable } from '@nestjs/common';
import { Either, right } from '@/core/either/either';
import { WeatherRepository } from '@/domain/weather/repositories/weather-repository';

export interface WeatherInsight {
  averageTemperature: number;
  averageHumidity: number;
  averageWindSpeed: number;
  mostCommonCondition: string;
  temperatureTrend: 'rising' | 'falling' | 'stable';
  comfortScore: number;
  comfortLevel: 'uncomfortable' | 'moderate' | 'comfortable' | 'pleasant';
  alerts: string[];
  summary: string;
  totalLogs: number;
}

type GenerateWeatherInsightsUseCaseResponse = Either<
  null,
  {
    insights: WeatherInsight;
  }
>;

@Injectable()
export class GenerateWeatherInsightsUseCase {
  constructor(private weatherRepository: WeatherRepository) {}

  async execute(): Promise<GenerateWeatherInsightsUseCaseResponse> {
    const recentLogs = await this.weatherRepository.findRecent(24);

    const totalLogsCount = await this.weatherRepository.count();

    if (recentLogs.length === 0) {
      return right({
        insights: this.getDefaultInsights(),
      });
    }

    const avgTemp =
      recentLogs.reduce((sum, log) => sum + log.temperature, 0) /
      recentLogs.length;

    const avgHumidity =
      recentLogs.reduce((sum, log) => sum + log.humidity, 0) /
      recentLogs.length;

    const avgWindSpeed =
      recentLogs.reduce((sum, log) => sum + log.windSpeed, 0) /
      recentLogs.length;

    const conditionCount = recentLogs.reduce(
      (acc, log) => {
        acc[log.weatherCondition] = (acc[log.weatherCondition] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    const mostCommonCondition = Object.entries(conditionCount).sort(
      ([, a], [, b]) => b - a,
    )[0][0];

    const firstHalf = recentLogs.slice(0, Math.floor(recentLogs.length / 2));
    const secondHalf = recentLogs.slice(Math.floor(recentLogs.length / 2));

    const avgTempFirstHalf =
      firstHalf.reduce((sum, log) => sum + log.temperature, 0) /
      firstHalf.length;
    const avgTempSecondHalf =
      secondHalf.reduce((sum, log) => sum + log.temperature, 0) /
      secondHalf.length;

    const tempDiff = avgTempSecondHalf - avgTempFirstHalf;
    let temperatureTrend: 'rising' | 'falling' | 'stable' = 'stable';

    if (tempDiff > 2) temperatureTrend = 'rising';
    else if (tempDiff < -2) temperatureTrend = 'falling';

    const comfortScore = this.calculateComfortScore(
      avgTemp,
      avgHumidity,
      avgWindSpeed,
    );

    const comfortLevel = this.getComfortLevel(comfortScore);

    const alerts = this.generateAlerts(
      avgTemp,
      avgHumidity,
      avgWindSpeed,
      recentLogs,
    );

    const summary = this.generateSummary(
      avgTemp,
      avgHumidity,
      temperatureTrend,
      mostCommonCondition,
      comfortLevel,
    );

    return right({
      insights: {
        averageTemperature: Math.round(avgTemp * 10) / 10,
        averageHumidity: Math.round(avgHumidity * 10) / 10,
        averageWindSpeed: Math.round(avgWindSpeed * 10) / 10,
        mostCommonCondition,
        temperatureTrend,
        comfortScore: Math.round(comfortScore),
        comfortLevel,
        alerts,
        summary,
        totalLogs: totalLogsCount,
      },
    });
  }

  private calculateComfortScore(
    temp: number,
    humidity: number,
    windSpeed: number,
  ): number {
    let score = 50;

    if (temp >= 20 && temp <= 25) {
      score += 30;
    } else if (temp >= 18 && temp <= 28) {
      score += 20;
    } else if (temp >= 15 && temp <= 30) {
      score += 10;
    } else if (temp < 10 || temp > 35) {
      score -= 30;
    }

    if (humidity >= 40 && humidity <= 60) {
      score += 20;
    } else if (humidity >= 30 && humidity <= 70) {
      score += 10;
    } else if (humidity < 20 || humidity > 80) {
      score -= 20;
    }

    if (windSpeed < 5) {
      score += 10;
    } else if (windSpeed > 15) {
      score -= 10;
    }

    return Math.max(0, Math.min(100, score));
  }

  private getComfortLevel(
    score: number,
  ): 'uncomfortable' | 'moderate' | 'comfortable' | 'pleasant' {
    if (score >= 80) return 'pleasant';
    if (score >= 60) return 'comfortable';
    if (score >= 40) return 'moderate';
    return 'uncomfortable';
  }

  private generateAlerts(
    avgTemp: number,
    avgHumidity: number,
    avgWindSpeed: number,
    logs: any[],
  ): string[] {
    const alerts: string[] = [];

    if (avgTemp > 32) alerts.push('Calor extremo - Mantenha-se hidratado');
    else if (avgTemp > 28)
      alerts.push('Temperatura alta - Evite exposição prolongada ao sol');
    else if (avgTemp < 10)
      alerts.push('Frio intenso - Agasalhe-se adequadamente');

    if (avgHumidity > 80)
      alerts.push('Umidade muito alta - Sensação de abafamento');
    else if (avgHumidity < 30) alerts.push('Ar seco - Hidrate-se bem');

    if (avgWindSpeed > 20)
      alerts.push('Ventos fortes - Atenção ao se deslocar');

    const highRainProbability = logs.some(
      (log) => log.rainProbability && log.rainProbability > 70,
    );
    if (highRainProbability)
      alerts.push('Alta probabilidade de chuva - Leve guarda-chuva');

    return alerts;
  }

  private generateSummary(
    avgTemp: number,
    avgHumidity: number,
    trend: string,
    condition: string,
    comfort: string,
  ): string {
    const tempStr = `${Math.round(avgTemp)}°C`;
    const humidityStr = `${Math.round(avgHumidity)}%`;

    let trendStr = 'estável';
    if (trend === 'rising') trendStr = 'em elevação';
    else if (trend === 'falling') trendStr = 'em queda';

    let comfortStr = 'desconfortável';
    if (comfort === 'pleasant') comfortStr = 'muito agradável';
    else if (comfort === 'comfortable') comfortStr = 'agradável';
    else if (comfort === 'moderate') comfortStr = 'moderado';

    return `Nas últimas 24 horas, a temperatura média foi de ${tempStr} com umidade de ${humidityStr}. A condição predominante foi "${condition}" e a temperatura está ${trendStr}. O clima está ${comfortStr} para atividades ao ar livre.`;
  }

  private getDefaultInsights(): WeatherInsight {
    return {
      averageTemperature: 0,
      averageHumidity: 0,
      averageWindSpeed: 0,
      mostCommonCondition: 'Sem dados',
      temperatureTrend: 'stable',
      comfortScore: 50,
      comfortLevel: 'moderate',
      alerts: ['Aguardando coleta de dados climáticos'],
      summary: 'Ainda não há dados climáticos suficientes para gerar insights.',
      totalLogs: 0,
    };
  }
}
