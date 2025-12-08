import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { WeatherLog, WeatherLogDocument } from './schemas/weather-log.schema';
import { CreateWeatherLogDto } from './dto/create-weather-log.dto';
import { QueryWeatherLogsDto } from './dto/query-weather-logs.dto';
import * as Excel from 'exceljs';
import { createObjectCsvWriter } from 'csv-writer';

@Injectable()
export class WeatherService {
  constructor(
    @InjectModel(WeatherLog.name)
    private weatherLogModel: Model<WeatherLogDocument>,
  ) {}

  async create(createWeatherLogDto: CreateWeatherLogDto): Promise<WeatherLog> {
    const createdLog = new this.weatherLogModel(createWeatherLogDto);
    return createdLog.save();
  }

  async findAll(query: QueryWeatherLogsDto) {
    const { page = 1, limit = 10, cidade, condicao } = query;
    const skip = (page - 1) * limit;

    const filter: any = {};
    if (cidade) {
      filter.cidade = { $regex: cidade, $options: 'i' };
    }
    if (condicao) {
      filter.condicao = { $regex: condicao, $options: 'i' };
    }

    const [data, total] = await Promise.all([
      this.weatherLogModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.weatherLogModel.countDocuments(filter).exec(),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getLatest(): Promise<WeatherLog | null> {
    return this.weatherLogModel.findOne().sort({ createdAt: -1 }).exec();
  }

  async exportToCSV(): Promise<string> {
    const logs = await this.weatherLogModel.find().sort({ createdAt: -1 }).exec();
    
    const csvWriter = createObjectCsvWriter({
      path: '/tmp/weather_logs.csv',
      header: [
        { id: 'cidade', title: 'Cidade' },
        { id: 'temperatura', title: 'Temperatura (°C)' },
        { id: 'umidade', title: 'Umidade (%)' },
        { id: 'velocidade_vento', title: 'Velocidade Vento (m/s)' },
        { id: 'condicao', title: 'Condição' },
        { id: 'timestamp', title: 'Data/Hora' },
      ],
    });

    await csvWriter.writeRecords(
      logs.map((log) => ({
        cidade: log.cidade,
        temperatura: log.temperatura,
        umidade: log.umidade,
        velocidade_vento: log.velocidade_vento || '',
        condicao: log.condicao,
        timestamp: log.timestamp,
      })),
    );

    return '/tmp/weather_logs.csv';
  }

  async exportToXLSX(): Promise<string> {
    const logs = await this.weatherLogModel.find().sort({ createdAt: -1 }).exec();
    
    const workbook = new Excel.Workbook();
    const worksheet = workbook.addWorksheet('Dados Climáticos');

    worksheet.columns = [
      { header: 'Cidade', key: 'cidade', width: 20 },
      { header: 'Temperatura (°C)', key: 'temperatura', width: 15 },
      { header: 'Umidade (%)', key: 'umidade', width: 15 },
      { header: 'Velocidade Vento (m/s)', key: 'velocidade_vento', width: 20 },
      { header: 'Condição', key: 'condicao', width: 15 },
      { header: 'Data/Hora', key: 'timestamp', width: 25 },
    ];

    logs.forEach((log) => {
      worksheet.addRow({
        cidade: log.cidade,
        temperatura: log.temperatura,
        umidade: log.umidade,
        velocidade_vento: log.velocidade_vento,
        condicao: log.condicao,
        timestamp: log.timestamp,
      });
    });

    const filePath = '/tmp/weather_logs.xlsx';
    await workbook.xlsx.writeFile(filePath);
    return filePath;
  }

  async getInsights() {
    const logs = await this.weatherLogModel
      .find()
      .sort({ createdAt: -1 })
      .limit(100)
      .exec();

    if (logs.length === 0) {
      return {
        message: 'Não há dados suficientes para gerar insights',
      };
    }

    const temperatures = logs.map((log) => log.temperatura);
    const humidities = logs.map((log) => log.umidade);
    const avgTemp = temperatures.reduce((a, b) => a + b, 0) / temperatures.length;
    const avgHumidity = humidities.reduce((a, b) => a + b, 0) / humidities.length;
    const maxTemp = Math.max(...temperatures);
    const minTemp = Math.min(...temperatures);

    // Tendência
    const recentTemps = logs.slice(0, 10).map((log) => log.temperatura);
    const olderTemps = logs.slice(10, 20).map((log) => log.temperatura);
    const recentAvg = recentTemps.reduce((a, b) => a + b, 0) / recentTemps.length;
    const olderAvg = olderTemps.length > 0 
      ? olderTemps.reduce((a, b) => a + b, 0) / olderTemps.length 
      : recentAvg;
    const trend = recentAvg > olderAvg ? 'subindo' : recentAvg < olderAvg ? 'descendo' : 'estável';

    // Classificação de conforto
    let comfortScore = 50;
    if (avgTemp >= 20 && avgTemp <= 26) comfortScore += 20;
    if (avgHumidity >= 40 && avgHumidity <= 60) comfortScore += 20;
    if (avgTemp < 15 || avgTemp > 30) comfortScore -= 20;
    if (avgHumidity < 30 || avgHumidity > 70) comfortScore -= 10;

    // Alertas
    const alerts: string[] = [];
    if (maxTemp > 35) alerts.push('Calor extremo detectado');
    if (minTemp < 5) alerts.push('Frio intenso detectado');
    if (avgHumidity > 80) alerts.push('Alta umidade');
    if (avgHumidity < 20) alerts.push('Baixa umidade');

    // Classificação do clima
    let climateClassification = 'agradável';
    if (avgTemp > 30) climateClassification = 'quente';
    if (avgTemp < 15) climateClassification = 'frio';
    if (logs.some((log) => log.condicao?.toLowerCase().includes('rain'))) {
      climateClassification = 'chuvoso';
    }

    return {
      resumo: {
        total_registros: logs.length,
        temperatura_media: Math.round(avgTemp * 10) / 10,
        temperatura_maxima: maxTemp,
        temperatura_minima: minTemp,
        umidade_media: Math.round(avgHumidity * 10) / 10,
        tendencia: trend,
      },
      conforto: {
        pontuacao: Math.max(0, Math.min(100, comfortScore)),
        classificacao: comfortScore >= 70 ? 'muito confortável' : 
                       comfortScore >= 50 ? 'confortável' : 
                       comfortScore >= 30 ? 'moderado' : 'desconfortável',
      },
      classificacao_clima: climateClassification,
      alertas: alerts.length > 0 ? alerts : ['Nenhum alerta'],
      insights_texto: `Nos últimos ${logs.length} registros, a temperatura média foi de ${Math.round(avgTemp * 10) / 10}°C, com umidade média de ${Math.round(avgHumidity * 10) / 10}%. A tendência de temperatura está ${trend}. O clima está classificado como ${climateClassification}.`,
    };
  }
}

