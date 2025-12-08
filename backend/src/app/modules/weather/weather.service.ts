import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/common/database/prisma.service';
import { OpenAIService } from '../openai/openai.service';

@Injectable()
export class WeatherService {
  constructor(
    private prismaService: PrismaService,
    private openAIService: OpenAIService,
  ) {}

  async createLog(weatherLogDto: {
    city?: string;
    country?: string;
    temperature?: number;
    humidity?: number;
    windSpeed?: number;
    skyCondition?: string;
    rainProbability?: string;
    timestamp?: number;
    insight?: string;
  }) {
    try {
      console.log('body', weatherLogDto);
      const aiInsight = await this.openAIService.chat(
        `Baseado nesses dados, o que pode ser feito de atividade nessas condições climáticas? Responda utilizando no máximo 200 caracteres. Dados: ${JSON.stringify(weatherLogDto)}`,
      );

      const weatherLog = await this.prismaService.weatherLog.create({
        data: { ...weatherLogDto, insight: aiInsight.content },
      });

      return weatherLog;
    } catch (err) {
      console.log('unexpected error: ', err);
    }
  }

  async listWeatherLogs() {
    try {
      const weatherLogs = await this.prismaService.weatherLog.findMany({});

      return weatherLogs;
    } catch (err) {
      console.log('unexpected error: ', err);
    }
  }
}
