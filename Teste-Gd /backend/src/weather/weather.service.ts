import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { WeatherLog, WeatherLogDocument } from './schemas/weather-log.schema';
import { CreateWeatherLogDto } from './dto/create-weather-log.dto';
import * as json2csv from 'json2csv';
import * as ExcelJS from 'exceljs';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class WeatherService {
    constructor(
        @InjectModel(WeatherLog.name)
        private weatherLogModel: Model<WeatherLogDocument>,
        private readonly httpService: HttpService,
    ) { }

    async create(createWeatherLogDto: CreateWeatherLogDto): Promise<WeatherLog> {
        const createdLog = new this.weatherLogModel(createWeatherLogDto);
        return createdLog.save();
    }

    async findAll(): Promise<WeatherLog[]> {
        return this.weatherLogModel.find().exec();
    }

    async getCsv(): Promise<string> {
        const logs = await this.findAll();
        const parser = new json2csv.Parser();
        return parser.parse(logs.map((log) => (log as any).toObject()));
    }

    async getXlsx(): Promise<any> {
        const logs = await this.findAll();
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('Weather Logs');

        sheet.columns = [
            { header: 'ID', key: '_id', width: 30 },
            { header: 'Temperature', key: 'temperature', width: 15 },
            { header: 'Rain', key: 'rain', width: 15 },
            { header: 'Source', key: 'source', width: 20 },
            { header: 'Date', key: 'createdAt', width: 25 },
        ];

        logs.forEach((log) => {
            const obj = (log as any).toObject();
            sheet.addRow({
                _id: obj._id.toString(),
                temperature: obj.temperature,
                rain: obj.rain,
                source: obj.source,
                createdAt: obj['createdAt'],
            });
        });

        return await workbook.xlsx.writeBuffer();
    }

    async getInsights(): Promise<any> {
        const logs = await this.findAll();

        // Retorna insights mesmo sem dados
        if (logs.length === 0) {
            return {
                averageTemperature: 0,
                totalRain: 0,
                totalLogs: 0,
                analysis: 'Aguardando dados climáticos para análise.',
                recommendation: 'O sistema está pronto para receber dados.',
            };
        }

        const avgTemp =
            logs.reduce((sum, log) => sum + log.temperature, 0) /
            logs.length;

        const totalRain = logs.reduce((sum, log) => sum + log.rain, 0);

        const avgHumidity =
            logs.reduce((sum, log) => sum + ((log as any).humidity || 0), 0) /
            logs.length;

        // Análise mais detalhada
        let analysis = '';
        if (avgTemp > 30) {
            analysis = 'Clima muito quente detectado. Temperaturas elevadas nos últimos registros.';
        } else if (avgTemp > 25) {
            analysis = 'Tendência de clima quente. Temperaturas acima da média.';
        } else if (avgTemp > 20) {
            analysis = 'Clima agradável e moderado. Temperaturas confortáveis.';
        } else if (avgTemp > 15) {
            analysis = 'Clima ameno. Temperaturas moderadas a frescas.';
        } else {
            analysis = 'Clima frio. Temperaturas abaixo da média.';
        }

        // Recomendações baseadas em múltiplos fatores
        let recommendation = '';
        if (totalRain > 50) {
            recommendation = 'Alta precipitação acumulada. Atenção para possíveis alagamentos.';
        } else if (totalRain > 20) {
            recommendation = 'Precipitação moderada. Mantenha guarda-chuva por perto.';
        } else if (avgHumidity < 30 && avgHumidity > 0) {
            recommendation = 'Umidade baixa. Mantenha-se hidratado e use protetor solar.';
        } else if (avgTemp > 30) {
            recommendation = 'Temperaturas elevadas. Evite exposição prolongada ao sol.';
        } else {
            recommendation = 'Condições climáticas favoráveis. Aproveite o dia!';
        }

        return {
            averageTemperature: parseFloat(avgTemp.toFixed(2)),
            totalRain: parseFloat(totalRain.toFixed(2)),
            totalLogs: logs.length,
            analysis,
            recommendation,
        };
    }

    async getCurrentWeather(city: string): Promise<any> {
        try {
            // 1. Geocoding
            const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=pt&format=json`;
            const { data: geoData } = await firstValueFrom(this.httpService.get(geoUrl));

            if (!geoData.results || geoData.results.length === 0) {
                return { error: 'Cidade não encontrada' };
            }

            const { latitude, longitude, name, admin1 } = geoData.results[0];

            // 2. Weather
            const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,weather_code,wind_speed_10m&timezone=America%2FSao_Paulo`;
            const { data: weatherData } = await firstValueFrom(this.httpService.get(weatherUrl));

            return {
                city: name,
                state: admin1,
                current: weatherData.current,
                units: weatherData.current_units
            };
        } catch (error) {
            console.error('Error fetching weather:', error);
            return { error: 'Erro ao buscar dados climáticos' };
        }
    }
}
