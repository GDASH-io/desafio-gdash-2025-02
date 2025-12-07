import { Injectable, Logger } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class AiInsightsService {
  private readonly logger = new Logger(AiInsightsService.name);
  private genAI: GoogleGenerativeAI | null = null;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      this.genAI = new GoogleGenerativeAI(apiKey);
    } else {
      this.logger.warn('GEMINI_API_KEY não configurada. Insights de IA desabilitados.');
    }
  }

  async generateInsights(weatherData: {
    temperatures: number[];
    humidities: number[];
    conditions: Record<string, number>;
    avgTemp: number;
    avgHumidity: number;
    maxTemp: number;
    minTemp: number;
    mostCommonCondition: string;
    totalRecords: number;
    dateRange: { from: string; to: string };
  }): Promise<string[]> {
    if (!this.genAI) {
      return this.getFallbackRecommendations(weatherData);
    }

    try {
      const model = this.genAI.getGenerativeModel({ model: 'gemini-2.5-flash-lite' });

      const prompt = `Você é um especialista em análise climática. Analise os seguintes dados meteorológicos e forneça recomendações práticas e acionáveis em português brasileiro.

Dados climáticos:
- Total de registros: ${weatherData.totalRecords}
- Período: ${new Date(weatherData.dateRange.from).toLocaleDateString('pt-BR')} até ${new Date(weatherData.dateRange.to).toLocaleDateString('pt-BR')}
- Temperatura média: ${weatherData.avgTemp.toFixed(2)}°C
- Temperatura máxima: ${weatherData.maxTemp.toFixed(2)}°C
- Temperatura mínima: ${weatherData.minTemp.toFixed(2)}°C
- Umidade média: ${weatherData.avgHumidity.toFixed(2)}%
- Condição mais comum: ${weatherData.mostCommonCondition}
- Distribuição de condições: ${JSON.stringify(weatherData.conditions)}

Forneça 3 a 5 recomendações práticas e acionáveis baseadas nesses dados. Seja específico e útil. Retorne apenas as recomendações, uma por linha, sem numeração, marcadores ou prefixos. Cada recomendação deve ser uma frase completa e direta.`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      // Processa a resposta e retorna array de recomendações
      const recommendations = text
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0 && !line.match(/^\d+[\.\)]/))
        .slice(0, 5);

      return recommendations.length > 0
        ? recommendations
        : this.getFallbackRecommendations(weatherData);
    } catch (error) {
      this.logger.error('Erro ao gerar insights com IA:', error);
      return this.getFallbackRecommendations(weatherData);
    }
  }

  private getFallbackRecommendations(weatherData: {
    avgTemp: number;
    avgHumidity: number;
    mostCommonCondition: string;
  }): string[] {
    const recommendations: string[] = [];

    if (weatherData.avgTemp > 30) {
      recommendations.push('Temperaturas altas detectadas. Considere medidas de resfriamento.');
    } else if (weatherData.avgTemp < 15) {
      recommendations.push('Temperaturas baixas detectadas. Considere medidas de aquecimento.');
    }

    if (weatherData.avgHumidity > 80) {
      recommendations.push('Umidade alta detectada. Atenção para possíveis chuvas.');
    } else if (weatherData.avgHumidity < 30) {
      recommendations.push('Umidade baixa detectada. Considere hidratação adicional.');
    }

    const condition = weatherData.mostCommonCondition.toLowerCase();
    if (condition.includes('rain') || condition.includes('storm')) {
      recommendations.push('Condições de chuva/tempestade detectadas. Tome precauções.');
    }

    return recommendations.length > 0
      ? recommendations
      : ['Dados climáticos dentro da normalidade.'];
  }
}

