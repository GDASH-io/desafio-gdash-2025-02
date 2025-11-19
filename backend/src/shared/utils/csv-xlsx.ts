import { Cursor } from 'mongoose';
import * as fastcsv from 'fast-csv';
import ExcelJS from 'exceljs';
import { Readable } from 'stream';

export function createCsvStream(cursor: Cursor<any, any>) {
  const stream = fastcsv.format({ headers: true });
  (async () => {
    for await (const doc of cursor) {
      stream.write({
        location: doc.location,
        lat: doc.lat,
        lon: doc.lon,
        timestamp: doc.timestamp.toISOString(),
        temperature_c: doc.temperature_c,
        humidity_pct: doc.humidity_pct,
        wind_speed_m_s: doc.wind_speed_m_s,
        condition: doc.condition,
        precip_probability_pct: doc.precip_probability_pct,
      });
    }
    stream.end();
  })();
  return stream;
}

export async function createXlsxBuffer(cursor: Cursor<any, any>) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('weather');
  sheet.columns = [
    { header: 'location', key: 'location', width: 20 },
    { header: 'lat', key: 'lat', width: 10 },
    { header: 'lon', key: 'lon', width: 10 },
    { header: 'timestamp', key: 'timestamp', width: 25 },
    { header: 'temperature_c', key: 'temperature_c', width: 14 },
    { header: 'humidity_pct', key: 'humidity_pct', width: 12 },
    { header: 'wind_speed_m_s', key: 'wind_speed_m_s', width: 14 },
    { header: 'condition', key: 'condition', width: 20 },
    { header: 'precip_probability_pct', key: 'precip_probability_pct', width: 18 },
  ];

  for await (const doc of cursor) {
    sheet.addRow({
      location: doc.location,
      lat: doc.lat,
      lon: doc.lon,
      timestamp: doc.timestamp.toISOString(),
      temperature_c: doc.temperature_c,
      humidity_pct: doc.humidity_pct,
      wind_speed_m_s: doc.wind_speed_m_s,
      condition: doc.condition,
      precip_probability_pct: doc.precip_probability_pct,
    });
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return buffer;
}
/**
 * Observação: createXlsxBuffer carrega em memória todo o XLSX — ok para conjuntos pequenos/médios. 
 * Para datasets muito grandes, considere gerar arquivos em disco temporário por streaming ou zíper multi-chunk.
 */