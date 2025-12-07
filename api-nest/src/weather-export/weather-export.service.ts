import { Injectable } from '@nestjs/common';
import * as csv from 'csv-stringify';
import * as ExcelJS from 'exceljs';
import { Weather } from 'src/weather/schema/weather.schema';

@Injectable()
export class WeatherExportService {
  generateCsv(data: Weather[]) {
    const stringifier = csv.stringify({
      header: true,
      columns: [
        { key: 'city', header: 'Cidade' },
        { key: 'timestamp', header: 'Data/Hora' },
        { key: 'temp', header: 'Temperatura (C)' },
        { key: 'humidity', header: 'Umidade (%)' },
        { key: 'condition', header: 'Condição' },
      ],
    });

    data.forEach((row) => {
      const formattedDate = new Date(row.timestamp * 1000).toLocaleString(
        'pt-BR',
      );
      stringifier.write({
        city: row.city,
        timestamp: formattedDate,
        temp: row.temp,
        humidity: row.humidity,
        condition: row.condition,
      });
    });

    stringifier.end();
    return stringifier;
  }

  async generateExcel(data: Weather[]) {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Relatório');

    worksheet.columns = [
      { header: 'Cidade', key: 'city', width: 20 },
      { header: 'Data Coleta', key: 'timestamp', width: 25 },
      { header: 'Temp (ºC)', key: 'temp', width: 15 },
      { header: 'Sensação', key: 'feels_like', width: 15 },
      { header: 'Umidade (%)', key: 'humidity', width: 15 },
      { header: 'Vento (m/s)', key: 'wind_speed', width: 15 },
      { header: 'Condição', key: 'condition', width: 25 },
    ];

    data.forEach((row) => {
      worksheet.addRow({
        city: row.city,
        timestamp: new Date(row.timestamp * 1000).toLocaleString('pt-BR'),
        temp: row.temp,
        feels_like: row.feels_like,
        humidity: row.humidity,
        wind_speed: row.wind_speed,
        condition: row.condition,
      });
    });

    worksheet.getRow(1).font = { bold: true };
    return await workbook.xlsx.writeBuffer();
  }
}
