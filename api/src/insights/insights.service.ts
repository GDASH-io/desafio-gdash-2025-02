import { Injectable } from '@nestjs/common';
import { WeatherService } from 'src/weather/weather.service';
import { GetInsightDto } from './DTO/get-insight.dto';

@Injectable()
export class InsightsService {
  constructor(private readonly wheatherService: WeatherService) {}
  async getResumeData(): Promise<string> {
    const climateDataFromLast20Records = (await this.wheatherService.getData())
      .slice(0, 20)
      .map((record) => {
        return {
          temperaturaAtual: record.temperaturaAtual,
          descricaoClima: record.descricaoClima,
          ventoVelocidade: record.ventoVelocidade,
          horaAtual: record.horaAtual,
          umidade: record.umidade,
        };
      });

    const promptIa = `
        Você é um analista climático.

        Gere um resumo inteligente baseado nos seguintes dados:

        ${JSON.stringify(climateDataFromLast20Records)}

        Resuma em até 5 linhas os principais pontos sobre temperatura, umidade, mudanças e alertas.
        `;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error(
        'A variável de ambiente da api do Gemini não foi localizada.',
      );
    }

    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
      {
        method: 'POST',
        headers: {
          'x-goog-api-key': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: promptIa }],
            },
          ],
        }),
      },
    );

    if (!response.ok) {
      console.log(response);
      throw new Error('Não foi possível buscar tente novamente.');
    }

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const dataResponse: GetInsightDto = await response.json();
    const insight = dataResponse.candidates[0].content.parts[0].text;
    return insight;
  }
}
