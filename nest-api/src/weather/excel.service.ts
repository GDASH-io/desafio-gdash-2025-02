import {
  Injectable,
  Logger,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { Weather, WeatherDocument } from './weather.schema';
import * as ExcelJS from 'exceljs';
import type { Response } from 'express';

@Injectable()
export class ExcelService {
  private readonly logger = new Logger(ExcelService.name);

  constructor(
    @InjectModel(Weather.name)
    private readonly weatherModel: Model<WeatherDocument>,
  ) {
    this.logger.log('✓ ExcelService inicializado');
  }

  async exportAll(res: Response) {
    try {
      this.logger.log('Gerando planilha com todos os dados');

      const records = await this.weatherModel
        .find()
        .sort({ timestamp: -1 })
        .lean();

      if (records.length === 0) {
        this.logger.warn('Nenhum registro disponível para exportação');
        throw new NotFoundException('Nenhum dado disponível para exportação');
      }

      this.logger.log(`Processando ${records.length} registros`);

      const workbook = new ExcelJS.Workbook();
      workbook.creator = 'Weather API';
      workbook.created = new Date();

      this.createSummarySheet(workbook, records);
      this.createHourlySheet(workbook, records);
      this.createDailySheet(workbook, records);

      const filename = `weather-data-${new Date().toISOString().split('T')[0]}.xlsx`;
      
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      );
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

      await workbook.xlsx.write(res);
      res.end();

      this.logger.log(`✓ Planilha gerada com sucesso: ${filename}`);
    } catch (error) {
      this.logger.error(`Erro ao gerar planilha: ${error.message}`, error.stack);

      if (error instanceof NotFoundException) {
        throw error;
      }

      if (!res.headersSent) {
        throw new InternalServerErrorException('Erro ao gerar planilha Excel');
      }
    }
  }

  async exportByDay(date: string, res: Response) {
    try {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        throw new NotFoundException('Formato de data inválido. Use YYYY-MM-DD');
      }

      this.logger.log(`Buscando dados para a data: ${date}`);

      const records = await this.weatherModel
        .find({
          'hourly.date': {
            $regex: `^${date}`,
          },
        })
        .sort({ timestamp: -1 })
        .lean();

      this.logger.log(`Encontrados ${records.length} registros`);

      if (records.length === 0) {
        this.logger.warn(`Nenhum dado encontrado para ${date}`);
        throw new NotFoundException(`Nenhum dado encontrado para a data ${date}`);
      }

      const workbook = new ExcelJS.Workbook();
      workbook.creator = 'Weather API';
      workbook.created = new Date();

      const worksheet = workbook.addWorksheet(`Dados de ${date}`);

      worksheet.columns = [
        { header: 'Horário', key: 'time', width: 20 },
        { header: 'Temperatura (°C)', key: 'temp', width: 18 },
        { header: 'Sensação Térmica (°C)', key: 'apparent', width: 22 },
        { header: 'Umidade (%)', key: 'humidity', width: 15 },
        { header: 'Chuva (mm)', key: 'rain', width: 15 },
        { header: 'Vento (km/h)', key: 'wind', width: 15 },
        { header: 'Pressão (hPa)', key: 'pressure', width: 15 },
      ];

      const headerRow = worksheet.getRow(1);
      headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      headerRow.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF4472C4' },
      };
      headerRow.alignment = { horizontal: 'center', vertical: 'middle' };

      const record = records[0];

      this.logger.log('Processando dados horários');

      if (!record.hourly?.date) {
        throw new NotFoundException('Registro não contém dados horários');
      }

      const dates = record.hourly.date || [];
      let rowsAdded = 0;

      dates.forEach((time, idx) => {
        if (typeof time === 'string' && time.startsWith(date)) {
          worksheet.addRow({
            time,
            temp: record.hourly.temperature_2m?.[idx] ?? null,
            apparent: record.hourly.apparent_temperature?.[idx] ?? null,
            humidity: record.hourly.relative_humidity_2m?.[idx] ?? null,
            rain: record.hourly.rain?.[idx] ?? null,
            wind: record.hourly.wind_speed_10m?.[idx] ?? null,
            pressure: record.hourly.surface_pressure?.[idx] ?? null,
          });
          rowsAdded++;
        }
      });

      this.logger.log(`Adicionadas ${rowsAdded} linhas na planilha`);

      if (rowsAdded === 0) {
        const availableDates = dates
          .filter((d) => typeof d === 'string')
          .map((d) => d.split(' ')[0])
          .filter((d, i, arr) => arr.indexOf(d) === i)
          .slice(0, 5);

        this.logger.warn(`Nenhum dado horário para ${date}`);

        throw new NotFoundException({
          message: 'Nenhum dado horário encontrado para esta data',
          date: date,
          availableDates,
        });
      }

      const filename = `weather-${date}.xlsx`;
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      );
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

      await workbook.xlsx.write(res);
      res.end();

      this.logger.log(`✓ Planilha gerada com sucesso: ${filename}`);
    } catch (error) {
      this.logger.error(`Erro ao gerar planilha do dia: ${error.message}`, error.stack);

      if (error instanceof NotFoundException) {
        if (!res.headersSent) {
          res.status(404).json(
            typeof error.getResponse() === 'object'
              ? error.getResponse()
              : { message: error.message, date },
          );
        }
        return;
      }

      if (!res.headersSent) {
        res.status(500).json({
          message: 'Erro ao gerar planilha',
          error: error.message,
          date,
        });
      }
    }
  }

  private createSummarySheet(workbook: ExcelJS.Workbook, records: any[]) {
    try {
      this.logger.debug('Criando aba de resumo');

      const worksheet = workbook.addWorksheet('Resumo');

      worksheet.columns = [
        { header: 'Data/Hora', key: 'timestamp', width: 20 },
        { header: 'Latitude', key: 'lat', width: 12 },
        { header: 'Longitude', key: 'lng', width: 12 },
        { header: 'Temp. Atual (°C)', key: 'temp', width: 18 },
        { header: 'Umidade (%)', key: 'humidity', width: 15 },
        { header: 'Vento (km/h)', key: 'wind', width: 15 },
      ];

      const headerRow = worksheet.getRow(1);
      headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      headerRow.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF2E75B6' },
      };
      headerRow.alignment = { horizontal: 'center' };

      records.forEach((record) => {
        worksheet.addRow({
          timestamp: record.timestamp,
          lat: record.latitude,
          lng: record.longitude,
          temp: record.current?.temperature_2m ?? null,
          humidity: record.current?.relative_humidity_2m ?? null,
          wind: record.current?.wind_speed_10m ?? null,
        });
      });

      this.logger.debug(`Aba Resumo criada com ${records.length} linhas`);
    } catch (error) {
      this.logger.error(`Erro ao criar aba de resumo: ${error.message}`);
      throw error;
    }
  }

  private createHourlySheet(workbook: ExcelJS.Workbook, records: any[]) {
    try {
      this.logger.debug('Criando aba de dados horários');

      const worksheet = workbook.addWorksheet('Dados Horários');

      worksheet.columns = [
        { header: 'Data/Hora', key: 'time', width: 20 },
        { header: 'Temperatura (°C)', key: 'temp', width: 18 },
        { header: 'Sensação (°C)', key: 'apparent', width: 18 },
        { header: 'Umidade (%)', key: 'humidity', width: 15 },
        { header: 'Chuva (mm)', key: 'rain', width: 12 },
        { header: 'Prob. Chuva (%)', key: 'rain_prob', width: 18 },
        { header: 'Vento 10m (km/h)', key: 'wind10', width: 18 },
        { header: 'Vento 80m (km/h)', key: 'wind80', width: 18 },
        { header: 'Pressão (hPa)', key: 'pressure', width: 15 },
        { header: 'Ponto Orvalho (°C)', key: 'dew', width: 20 },
      ];

      const headerRow = worksheet.getRow(1);
      headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      headerRow.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF70AD47' },
      };
      headerRow.alignment = { horizontal: 'center' };

      let totalRows = 0;

      records.forEach((record) => {
        if (!record.hourly) return;

        const dates = record.hourly.date || [];
        dates.forEach((time, idx) => {
          worksheet.addRow({
            time,
            temp: record.hourly.temperature_2m?.[idx] ?? null,
            apparent: record.hourly.apparent_temperature?.[idx] ?? null,
            humidity: record.hourly.relative_humidity_2m?.[idx] ?? null,
            rain: record.hourly.rain?.[idx] ?? null,
            rain_prob: record.hourly.precipitation_probability?.[idx] ?? null,
            wind10: record.hourly.wind_speed_10m?.[idx] ?? null,
            wind80: record.hourly.wind_speed_80m?.[idx] ?? null,
            pressure: record.hourly.surface_pressure?.[idx] ?? null,
            dew: record.hourly.dew_point_2m?.[idx] ?? null,
          });
          totalRows++;
        });
      });

      this.logger.debug(`Aba Dados Horários criada com ${totalRows} linhas`);
    } catch (error) {
      this.logger.error(`Erro ao criar aba horária: ${error.message}`);
      throw error;
    }
  }

  private createDailySheet(workbook: ExcelJS.Workbook, records: any[]) {
    try {
      this.logger.debug('Criando aba de dados diários');

      const worksheet = workbook.addWorksheet('Dados Diários');

      worksheet.columns = [
        { header: 'Data', key: 'date', width: 15 },
        { header: 'Temp. Máx (°C)', key: 'max', width: 18 },
        { header: 'Temp. Mín (°C)', key: 'min', width: 18 },
        { header: 'Sensação Máx (°C)', key: 'apparent_max', width: 20 },
        { header: 'Sensação Mín (°C)', key: 'apparent_min', width: 20 },
        { header: 'Vento Máx (km/h)', key: 'wind_max', width: 20 },
      ];

      const headerRow = worksheet.getRow(1);
      headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      headerRow.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFFFC000' },
      };
      headerRow.alignment = { horizontal: 'center' };

      const dailyMap = new Map<string, any>();

      records.forEach((record) => {
        if (!record.daily) return;

        const dates = record.daily.date || [];
        dates.forEach((date, idx) => {
          const dateStr = typeof date === 'string' ? date.split('T')[0] : String(date);

          if (!dailyMap.has(dateStr)) {
            dailyMap.set(dateStr, {
              date: dateStr,
              max: record.daily.temperature_2m_max?.[idx] ?? null,
              min: record.daily.temperature_2m_min?.[idx] ?? null,
              apparent_max: record.daily.apparent_temperature_max?.[idx] ?? null,
              apparent_min: record.daily.apparent_temperature_min?.[idx] ?? null,
              wind_max: record.daily.wind_speed_10m_max?.[idx] ?? null,
            });
          }
        });
      });

      Array.from(dailyMap.values())
        .sort((a, b) => a.date.localeCompare(b.date))
        .forEach((row) => worksheet.addRow(row));

      this.logger.debug(`Aba Dados Diários criada com ${dailyMap.size} linhas`);
    } catch (error) {
      this.logger.error(`Erro ao criar aba diária: ${error.message}`);
      throw error;
    }
  }

  async getAvailableDates(res: Response) {
    try {
      this.logger.log('Listando datas disponíveis');

      const records = await this.weatherModel
        .find()
        .sort({ timestamp: -1 })
        .limit(100)
        .lean();

      const dates = new Set<string>();

      records.forEach((record) => {
        if (record.hourly?.date) {
          record.hourly.date.forEach((dateTime) => {
            if (typeof dateTime === 'string') {
              const date = dateTime.split(' ')[0];
              dates.add(date);
            }
          });
        }
      });

      const sortedDates = Array.from(dates).sort().reverse();

      this.logger.log(`✓ ${sortedDates.length} datas disponíveis`);

      res.json({
        message: 'Datas disponíveis para export',
        total: sortedDates.length,
        dates: sortedDates,
        example: sortedDates.length > 0 ? `GET /weather/export/day/${sortedDates[0]}` : null,
      });
    } catch (error) {
      this.logger.error(`Erro ao buscar datas disponíveis: ${error.message}`, error.stack);
      res.status(500).json({
        message: 'Erro ao buscar datas',
        error: error.message,
      });
    }
  }
}