import { Injectable, Logger } from '@nestjs/common';
import OpenAI from 'openai';
import { WeatherService } from '../weather/weather.service';

@Injectable()
export class InsightsService {
  private openai: OpenAI;
  private readonly logger = new Logger(InsightsService.name);

  constructor(private weatherService: WeatherService) {
    if (process.env.OPENAI_API_KEY) {
      this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    }
  }

  async generateInsight() {
    const history = await this.weatherService.findLatest(6);

    if (!history || history.length < 2) {
      return {
        message:
          'Dados insuficientes para gerar insights. Aguarde mais coletas.',
        status: 'warning',
      };
    }

    if (!this.openai) {
      return {
        error:
          'Funcionalidade indisponível: API Key da OpenAI não configurada.',
        status: 'error',
      };
    }

    const chronologicalData = history.reverse();

    return this.callOpenAI(chronologicalData);
  }

  private async callOpenAI(data: any[]) {
    this.logger.log('💸 Chamando OpenAI (GPT-4o-mini)...');

    const dataContext = data
      .map(
        (d) =>
          `- ${new Date(d.timestamp * 1000).toLocaleTimeString('pt-BR')}: ${d.temp}°C, Umidade ${d.humidity}%, ${d.condition}`,
      )
      .join('\n');

    try {
      const completion = await this.openai.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: `Você é um meteorologista sênior. 
Analise os dados históricos fornecidos da cidade de ${data[0].city}.
Retorne um JSON puro (sem markdown) com as chaves:
- resumo: Uma análise detalhada citando a variação de temperatura e umidade (ex: "A temperatura caiu de 25°C para 19°C nas últimas 3 horas com aumento da umidade").
- recomendacao: Uma dica prática baseada no clima (vestuário, atividades ao ar livre).
- alerta: (Opcional) Apenas se houver risco real (UV extremo, ventania > 20km/h, chuva forte). Caso contrário, null.`,
          },
          {
            role: 'user',
            content: `Dados das últimas horas:\n${dataContext}`,
          },
        ],
        model: 'gpt-4o-mini',
        max_tokens: 200,
        temperature: 0.7,
        response_format: { type: 'json_object' },
      });

      const rawContent = completion.choices[0].message.content || '';

      let jsonContent;
      try {
        jsonContent = JSON.parse(rawContent);
      } catch (e) {
        jsonContent = rawContent;
      }

      return {
        source: 'OpenAI GPT-4o-mini',
        ai_response: jsonContent,
        timestamp: new Date(),
      };
    } catch (error) {
      this.logger.error('Erro na OpenAI:', error);
      return {
        error: 'Falha ao gerar insight com IA.',
        details: error.message,
      };
    }
  }
}
