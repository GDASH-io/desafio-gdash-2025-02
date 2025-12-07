import { Injectable, NotFoundException } from '@nestjs/common';
import { WeatherService } from '../weather/weather.service';
import { GeminiService } from './gemini.service';
import { Weather } from '../weather/schemas/weatherSchema';
import { z } from 'zod';

interface WeatherInsightsParams {
    id?: string;
    location?: string;
}

export interface WeatherInsightsResult {
    overview: string;
    warnings: string[];
    recommendations: string[];
    ideas: string[];
}

const WeatherInsightsZodSchema = z.object({
    overview: z.string().describe('Resumo geral em português sobre o clima.'),
    warnings: z.array(z.string()).describe('Avisos sobre riscos ou extremos climáticos.'),
    recommendations: z
        .array(z.string())
        .describe('Recomendações práticas (ex.: levar guarda-chuva, usar protetor solar, etc.).'),
    ideas: z
        .array(z.string())
        .describe('Ideias de atividades adequadas ao clima (ir ao parque, ficar em casa, ir à piscina, etc.).'),
});

const WEATHER_INSIGHTS_JSON_SCHEMA = {
    type: 'object',
    properties: {
        overview: { type: 'string' },
        warnings: {
            type: 'array',
            items: { type: 'string' },
        },
        recommendations: {
            type: 'array',
            items: { type: 'string' },
        },
        ideas: {
            type: 'array',
            items: { type: 'string' },
        },
    },
    required: ['overview', 'warnings', 'recommendations', 'ideas'],
};

@Injectable()
export class AiInsightsService {
    constructor(
        private readonly weatherService: WeatherService,
        private readonly geminiService: GeminiService,
    ) {}

    async generateWeatherInsights(
        params: WeatherInsightsParams = {},
    ): Promise<WeatherInsightsResult> {
        const { id, location } = params;

        let entries: Weather[] = [];
        let contextLabel = '';

        if (id) {
            const one = await this.weatherService.findOne(id);
            if(!one) {
                throw new NotFoundException(`Weather entry with ID ${id} not found.`);
            }
            entries = [one];
            contextLabel = `Análise detalhada de um único registro de clima (ID: ${id}).`;
        } else if (location) {
            entries = await this.weatherService.findAllByLocation(location);
            contextLabel = `Análise de todos os registros de clima para locais que contêm "${location}".`;
        } else {
            const { weatherEntries } = await this.weatherService.findAll(1, 50);
            entries = weatherEntries;
            contextLabel = 'Análise geral dos últimos registros de clima.';
        }

        if (!entries.length) {
            throw new NotFoundException('No weather entries found for the specified criteria.');
        }

        const dataForPrompt = entries
            .map(w => {
                const dateIso =
                    w.date instanceof Date ? w.date.toISOString() : new Date(w.date).toISOString();
                return `${dateIso} - ${w.location}: ${w.temperature}°C, ${w.humidity}% hum, rain ${w.rain}mm`;
            })
            .join('\n');

        const prompt = `
Você é um assistente de clima que gera conselhos práticos para uma pessoa comum.

${contextLabel}

Dados de entrada (linhas com data, local, temperatura, umidade e chuva):
${dataForPrompt}

Com base APENAS nesses dados, produza um resumo pensado para o dia a dia da pessoa, usando linguagem simples e direta.

Preencha o JSON seguindo exatamente esta estrutura (não use outros nomes de campos):

{
  "overview": "Resumo geral em 1 a 3 frases sobre como está o clima e como a pessoa provavelmente vai se sentir (ex.: calor, frio, agradável, úmido, seco, chuva, etc.).",
  "warnings": [
    "Avisos curtos sobre possíveis riscos ou incômodos (ex.: calor forte à tarde, chance de chuva, frio mais intenso à noite)."
  ],
  "recommendations": [
    "Recomendações práticas em frases curtas (ex.: levar guarda-chuva, usar protetor solar, levar casaco leve, beber bastante água)."
  ],
  "ideas": [
    "Ideias de atividades adequadas ao clima em frases curtas (ex.: bom dia para ir ao parque, aproveitar piscina, ficar em casa vendo filme, caminhar ao ar livre)."
  ]
}

Regras importantes:
- Sempre responda em português do Brasil.
- Fale SEMPRE como se estivesse ajudando uma pessoa a decidir o que fazer no dia, não como um cientista de dados.
- Mesmo que haja poucos registros, NÃO critique a quantidade de dados e NÃO fale sobre coleta de dados ou análise estatística.
- Foque em sensações (calor/frio/conforto), riscos (chuva forte, sol forte, vento frio) e ações (o que levar, o que fazer, onde ir).
- Responda APENAS com o JSON pedido, sem texto extra.
        `.trim();

        const rawResult = await this.geminiService.generateJson<WeatherInsightsResult>(
            prompt,
            WEATHER_INSIGHTS_JSON_SCHEMA,
        );

        const parsed = WeatherInsightsZodSchema.parse(rawResult);
        return parsed;
    }
}