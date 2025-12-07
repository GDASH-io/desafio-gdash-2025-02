import { Weather } from 'src/database/schemas/weather.schema';

/**
 * This insights will be generated with calculations.
 * Without external APIs costs.
 */

export class WeatherInsightsService {
  static generateInsights(records: Weather[]) {
    const temps = records.map((r) => r.temperature);
    const hums = records.map((r) => r.humidity);
    const winds = records.map((r) => r.wind_speed);
    const rains = records.map((r) => r.precipitation_mm);

    const avgTemp = this.average(temps);
    const avgHumidity = this.average(hums);

    return {
      average_temperature: avgTemp,
      average_humidity: avgHumidity,
      trend: this.temperatureTrend(temps),
      comfort_score: this.comfortScore(
        avgTemp,
        avgHumidity,
        winds[winds.length - 1],
      ),
      classification: this.classifyDay(avgTemp, rains[rains.length - 1]),
      alerts: this.generateAlerts(
        avgTemp,
        rains[rains.length - 1],
        winds[winds.length - 1],
      ),
      summary: this.summary(
        avgTemp,
        avgHumidity,
        temps,
        rains[rains.length - 1],
      ),
    };
  }

  private static average(arr: number[]): number {
    return Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2));
  }

  private static temperatureTrend(temps: number[]): string {
    if (temps.length < 2) return 'estável';

    const diff = temps[temps.length - 1] - temps[0];

    if (diff > 1) return 'subindo';
    if (diff < -1) return 'caindo';
    return 'estável';
  }

  private static comfortScore(
    temp: number,
    humidity: number,
    wind: number,
  ): number {
    let score = 100;

    // Good temperature range (20-26C)
    if (temp < 20) score -= (20 - temp) * 2;
    if (temp > 25) score -= (temp - 26) * 2;

    // Good humidity range (40%-60%)
    if (humidity < 40) score -= (40 - humidity) * 1.5;
    if (humidity > 60) score -= (humidity - 60) * 1.5;

    // Wind above 20 km/h reduces comfort
    if (wind > 20) score -= (wind - 20) * 2;

    return Math.max(0, Math.min(100, Math.round(score)));
  }

  private static classifyDay(temp: number, rain: number): string {
    if (rain > 3) return 'chuvoso';
    if (temp < 12) return 'frio intenso';
    if (temp < 18) return 'frio';
    if (temp < 26) return 'agradável';
    if (temp < 32) return 'quente';
    return 'calor extremo';
  }

  private static generateAlerts(
    temp: number,
    rain: number,
    wind: number,
  ): string[] {
    const alerts: string[] = [];

    if (temp > 35) alerts.push('⚠️ Calor extremo');
    if (temp < 5) alerts.push('❄️ Frio intenso');
    if (rain > 5) alerts.push('🌧️ Alta chance de chuva forte');
    if (wind > 40) alerts.push('🌬️ Vento muito forte');

    return alerts;
  }

  private static summary(
    avgTemp: number,
    avgHumidity: number,
    temps: number[],
    rain: number,
  ): string {
    const trend = this.temperatureTrend(temps);
    const classification = this.classifyDay(avgTemp, rain);
    return `O clima hoje está ${classification}. Nos últimos ${temps.length} registros, a temperatura média foi de ${avgTemp}°C com umidade média de ${avgHumidity}%. A tendência da temperatura está ${trend}.`;
  }
}
