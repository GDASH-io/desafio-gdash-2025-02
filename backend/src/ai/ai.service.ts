import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { Insight, InsightDocument } from './schemas/insight.schema';
import { Weather, WeatherDocument } from '../weather/schemas/weather.schema';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private genAI: GoogleGenerativeAI;
  private model: any;
  private useMock = false;

  constructor(
    @InjectModel(Insight.name) private insightModel: Model<InsightDocument>,
    @InjectModel(Weather.name) private weatherModel: Model<WeatherDocument>,
  ) {
    const apiKey = process.env.GEMINI_API_KEY;
    const mockEnv = process.env.GEMINI_MOCK === 'true' || process.env.GEMINI_MOCK === '1';
    this.useMock = mockEnv;

    // If mock mode explicitly enabled, prefer mock regardless of API key presence
    if (this.useMock) {
      this.logger.log('GEMINI_MOCK enabled. AiService will generate mock insights.');
      return;
    }

    if (!apiKey) {
      this.logger.warn('GEMINI_API_KEY not set. AI insights will be disabled.');
    } else {
      this.genAI = new GoogleGenerativeAI(apiKey);
      this.model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
      this.logger.log('Google Gemini AI initialized successfully');
    }
  }

  async generateInsight(type: 'automatic' | 'on-demand' | 'scheduled', dataFilter?: any): Promise<InsightDocument> {
    if (!this.model && !this.useMock) {
      throw new Error('Gemini AI not configured. Set GEMINI_API_KEY in environment or enable GEMINI_MOCK=true for dev mode.');
    }

    try {
      // Buscar dados meteorológicos recentes
      const filter = dataFilter || {};
      const weatherData = await this.weatherModel
        .find(filter)
        .sort({ collected_at: -1 })
        .limit(100)
        .lean();

      if (weatherData.length === 0) {
        this.logger.warn('No weather data available for insight generation');
        return null;
      }

      // Calcular estatísticas
      const temperatures = weatherData.map(d => d.weather?.temperature).filter(t => t != null);
      const humidities = weatherData.map(d => d.weather?.humidity).filter(h => h != null);
      const windSpeeds = weatherData.map(d => d.weather?.wind_speed).filter(w => w != null);

      const avgTemp = temperatures.reduce((a, b) => a + b, 0) / temperatures.length;
      const maxTemp = Math.max(...temperatures);
      const minTemp = Math.min(...temperatures);
      const avgHumidity = humidities.reduce((a, b) => a + b, 0) / humidities.length;
      const avgWindSpeed = windSpeeds.reduce((a, b) => a + b, 0) / windSpeeds.length;

      // Preparar prompt para o Gemini
      const prompt = `
Você é um especialista em análise meteorológica. Analise os seguintes dados climáticos recentes e forneça insights valiosos e práticos.

**Dados Coletados:**
- Total de registros: ${weatherData.length}
- Período: ${weatherData[weatherData.length - 1]?.collected_at} até ${weatherData[0]?.collected_at}
- Localização: Lat ${weatherData[0]?.location?.lat}, Lon ${weatherData[0]?.location?.lon}

**Estatísticas:**
- Temperatura média: ${avgTemp.toFixed(1)}°C
- Temperatura máxima: ${maxTemp.toFixed(1)}°C
- Temperatura mínima: ${minTemp.toFixed(1)}°C
- Umidade média: ${avgHumidity.toFixed(1)}%
- Velocidade média do vento: ${avgWindSpeed.toFixed(1)} km/h

**Condições mais frequentes:**
${this.getTopConditions(weatherData).map(c => `- ${c.condition}: ${c.count} vezes`).join('\n')}

Por favor, forneça:
1. Uma análise concisa das tendências climáticas observadas
2. Insights práticos sobre padrões identificados
3. Recomendações para os próximos dias baseadas nos dados
4. Alertas importantes (se houver condições extremas)

Responda em português, de forma clara e direta, em no máximo 300 palavras.
`;

      this.logger.log(`Generating AI insight (${type})...`);

      let text: string;
      if (this.useMock) {
        // Simple mock summary using the computed statistics
        const topConditions = this.getTopConditions(weatherData)
          .map(c => `${c.condition} (${c.count})`)
          .join(', ');
        text = `Temperatura média ${avgTemp.toFixed(1)}°C (mín ${minTemp.toFixed(1)}°C, max ${maxTemp.toFixed(1)}°C). Umidade média ${avgHumidity.toFixed(1)}%. Vento médio ${avgWindSpeed.toFixed(1)} km/h. Condições mais frequentes: ${topConditions}. Recomendações: acompanhar variação de temperatura; preparar alertas se temperatura > ${maxTemp.toFixed(1)}°C ou < ${minTemp.toFixed(1)}°C.`;
      } else {
        const result = await this.model.generateContent(prompt);
        const response = await result.response;
        text = response.text();
      }

      // Salvar insight no banco
      const insight = new this.insightModel({
        type,
        title: `Análise Meteorológica - ${new Date().toLocaleDateString('pt-BR')}`,
        content: text,
        metadata: {
          dataPoints: weatherData.length,
          startDate: weatherData[weatherData.length - 1]?.collected_at,
          endDate: weatherData[0]?.collected_at,
          averageTemp: parseFloat(avgTemp.toFixed(1)),
          maxTemp: parseFloat(maxTemp.toFixed(1)),
          minTemp: parseFloat(minTemp.toFixed(1)),
          avgHumidity: parseFloat(avgHumidity.toFixed(1)),
          avgWindSpeed: parseFloat(avgWindSpeed.toFixed(1)),
        },
        generatedAt: new Date(),
      });

      const saved = await insight.save();
      this.logger.log(`AI insight generated successfully (ID: ${saved._id})`);
      return saved;
    } catch (error) {
      this.logger.error(`Failed to generate AI insight: ${error.message}`, error.stack);
      throw error;
    }
  }

  async getRecentInsights(limit = 10): Promise<InsightDocument[]> {
    return this.insightModel
      .find()
      .sort({ generatedAt: -1 })
      .limit(limit)
      .lean();
  }

  async getInsightById(id: string): Promise<InsightDocument> {
    return this.insightModel.findById(id).lean();
  }

  private getTopConditions(weatherData: any[]): { condition: string; count: number }[] {
    const conditionCounts = new Map<string, number>();
    weatherData.forEach(d => {
      const condition = d.weather?.condition_text || 'Unknown';
      conditionCounts.set(condition, (conditionCounts.get(condition) || 0) + 1);
    });

    return Array.from(conditionCounts.entries())
      .map(([condition, count]) => ({ condition, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }
}
