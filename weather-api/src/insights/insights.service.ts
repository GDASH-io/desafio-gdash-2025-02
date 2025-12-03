import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import Groq from "groq-sdk";
import { WeatherLog } from "../weather/weather.schema";

@Injectable()
export class InsightsService {
  private groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
  });

  constructor(
    @InjectModel('WeatherLog')
    private weatherModel: Model<WeatherLog>,
  ) {}

  async generateInsight() {
    const last = await this.weatherModel.findOne().sort({ createdAt: -1 }).lean();

    if (!last) {
      return { insight: "Nenhum dado de clima disponível ainda." };
    }

    const prompt = `
      Gere um insight climático curto (1 ou 2 frases), claro e profissional
      baseado nos dados:

      Temperatura: ${last.temperature}°C
      Sensação térmica: ${last.feels_like}°C
      Umidade: ${last.humidity}%
      Nuvens: ${last.cloud_cover}%
      Vento: ${last.wind_speed} km/h
      Pressão: ${last.pressure} hPa
      Condição: ${last.condition}
      Probabilidade de chuva: ${last.rain_probability}%

      NÃO use linguagem robótica.
      Responda direto, como se fosse um meteorologista.
    `;

    const response = await this.groq.chat.completions.create({
      messages: [{ role: "user", content: prompt }],
      model: "openai/gpt-oss-20b",
      reasoning_effort: "medium",
    });

    const insight = response.choices[0].message.content;

    return { insight, data: last };
  }
}
