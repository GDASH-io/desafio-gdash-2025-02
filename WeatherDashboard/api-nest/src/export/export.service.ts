import { Injectable } from '@nestjs/common';
import * as ExcelJS from 'exceljs';

export interface WeatherExportRow {
    location: string;
    date: string;
    temperature: number;
    humidity: number;
    rain: number;
    rainProbability?: number;
    windSpeed?: number;
    clouds?: number;
}

@Injectable()
export class ExportService {
    private exportToCsv(rows: WeatherExportRow[]): string {
        if(rows.length === 0) {
            return '';
        }

        const headers = Object.keys(rows[0]).join(',');
        const csvRows = rows.map(row => {
            return Object.values(row).map(value => 
                typeof value === 'string' && value.includes(',') ? `"${value}"` : value
            ).join(',');
        });

        return [headers, ...csvRows].join('\n');
    }

    toWeatherCsv(rows: WeatherExportRow[]) {
        return this.exportToCsv(rows);
    }

    async toWeatherXlsx(rows: WeatherExportRow[]): Promise<Buffer> {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Weather Data');

        worksheet.columns = [
            { header: 'Location', key: 'location', width: 20 },
            { header: 'Date', key: 'date', width: 20 },
            { header: 'Temperature (°C)', key: 'temperature', width: 15 },
            { header: 'Humidity (%)', key: 'humidity', width: 15 },
            { header: 'Rain (mm)', key: 'rain', width: 10 },
            { header: 'Rain Probability (%)', key: 'rainProbability', width: 20 },
            { header: 'Wind Speed (km/h)', key: 'windSpeed', width: 15 },
            { header: 'Clouds (%)', key: 'clouds', width: 10 },
        ];

        rows.forEach(row => {
            worksheet.addRow(row);
        });

        const headerRow = worksheet.getRow(1);
        headerRow.eachCell((cell) => {
            cell.alignment = { horizontal: 'center' };
            cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
            cell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FF1F4E79' },
            };
            cell.border = {
                top: { style: 'thin', color: { argb: 'FF000000' } },
                left: { style: 'thin', color: { argb: 'FF000000' } },
                bottom: { style: 'thin', color: { argb: 'FF000000' } },
                right: { style: 'thin', color: { argb: 'FF000000' } },
            };
        });

        const lastRow = worksheet.lastRow?.number ?? 1;
        for (let rowNumber = 2; rowNumber <= lastRow; rowNumber++) {
            const row = worksheet.getRow(rowNumber);
            row.eachCell(cell => {
                cell.border = {
                    top:    { style: 'thin' },
                    left:   { style: 'thin' },
                    bottom: { style: 'thin' },
                    right:  { style: 'thin' },
                };
            });
        }

        worksheet.getColumn('date').numFmt = 'yyyy-mm-dd hh:mm:ss';

        const buffer = await workbook.xlsx.writeBuffer();
        return Buffer.from(buffer);
    }
}
