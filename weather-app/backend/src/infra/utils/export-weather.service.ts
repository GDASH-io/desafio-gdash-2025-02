import { Injectable } from '@nestjs/common';
import { WeatherLog } from '@/domain/weather/entities/weather-log';
import { Parser } from 'json2csv';
import * as ExcelJS from 'exceljs';

@Injectable()
export class ExportWeatherService {
  async exportToCSV(weatherLogs: WeatherLog[]): Promise<string> {
    const data = weatherLogs.map((log) => ({
      id: log.id.toString(),
      location: log.location,
      latitude: log.latitude,
      longitude: log.longitude,
      temperature: log.temperature,
      humidity: log.humidity,
      windSpeed: log.windSpeed,
      weatherCondition: log.weatherCondition,
      rainProbability: log.rainProbability ?? 'N/A',
      timestamp: log.timestamp.toISOString(),
      collectedAt: log.collectedAt.toISOString(),
    }));

    const fields = [
      'id',
      'location',
      'latitude',
      'longitude',
      'temperature',
      'humidity',
      'windSpeed',
      'weatherCondition',
      'rainProbability',
      'timestamp',
      'collectedAt',
    ];

    const parser = new Parser({ fields });
    return parser.parse(data);
  }

  async exportToXLSX(weatherLogs: WeatherLog[]): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Weather Data');

    worksheet.columns = [
      { header: 'ID', key: 'id', width: 30 },
      { header: 'Location', key: 'location', width: 20 },
      { header: 'Latitude', key: 'latitude', width: 12 },
      { header: 'Longitude', key: 'longitude', width: 12 },
      { header: 'Temperature (°C)', key: 'temperature', width: 15 },
      { header: 'Humidity (%)', key: 'humidity', width: 12 },
      { header: 'Wind Speed (km/h)', key: 'windSpeed', width: 18 },
      { header: 'Condition', key: 'weatherCondition', width: 20 },
      { header: 'Rain Probability (%)', key: 'rainProbability', width: 20 },
      { header: 'Timestamp', key: 'timestamp', width: 20 },
      { header: 'Collected At', key: 'collectedAt', width: 20 },
    ];

    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4472C4' },
    };
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };

    weatherLogs.forEach((log) => {
      worksheet.addRow({
        id: log.id.toString(),
        location: log.location,
        latitude: log.latitude,
        longitude: log.longitude,
        temperature: log.temperature,
        humidity: log.humidity,
        windSpeed: log.windSpeed,
        weatherCondition: log.weatherCondition,
        rainProbability: log.rainProbability ?? 'N/A',
        timestamp: log.timestamp.toISOString(),
        collectedAt: log.collectedAt.toISOString(),
      });
    });

    return (await workbook.xlsx.writeBuffer()) as unknown as Buffer;
  }
}
