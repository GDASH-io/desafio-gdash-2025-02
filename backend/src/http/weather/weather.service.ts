import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Weather } from 'src/database/schemas/weather.schema';
import { WeatherDTO } from '../dto/weather.dto';
import * as ExcelJS from 'exceljs';

export interface OpenMeteoHourlyForecast {
  latitude: number;
  longitude: number;
  generationtime_ms: number;
  utc_offset_seconds: number;
  timezone: string;
  timezone_abbreviation: string;
  elevation: number;

  hourly: {
    time: string[]; // ISO strings
    temperature_2m: number[]; // same length as time[]
  };

  hourly_units: {
    time: string; // "iso8601"
    temperature_2m: string; // "°C"
  };
}

export interface HourTemperaturePoint {
  hour: number; // 0–23
  temperature: number; // °C
  source: 'historical' | 'forecast';
}

@Injectable()
export class WeatherService {
  constructor(
    @InjectModel(Weather.name) private weatherModel: Model<Weather>,
  ) {}

  async create(data: WeatherDTO) {
    const created = new this.weatherModel(data);
    return created.save();
  }

  async findAll() {
    return this.weatherModel.find().sort({ created_at: -1 });
  }

  async findAllLimited(limit: number) {
    return this.weatherModel.find().sort({ created_at: -1 }).limit(limit);
  }

  async findLatest() {
    return this.weatherModel.findOne().sort({ created_at: -1 }).exec();
  }

  async getTodayHourly() {
    const now = new Date();
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const historicalRaw = await this.weatherModel.aggregate<{
      hour: number;
      temperature: number;
    }>([
      {
        $match: {
          created_at: { $gte: startOfDay, $lte: now },
        },
      },
      {
        $project: {
          hour: { $hour: '$created_at' },
          temperature: 1,
        },
      },
      { $sort: { hour: 1 } },
    ]);

    const historical: HourTemperaturePoint[] = historicalRaw.map((h) => ({
      hour: h.hour,
      temperature: h.temperature,
      source: 'historical',
    }));

    // Get forecast from database
    const latestWithForecast = await this.weatherModel
      .findOne({ forecast: { $exists: true, $ne: [] } })
      .sort({ created_at: -1 })
      .exec();

    const forecastToday: HourTemperaturePoint[] = [];
    if (latestWithForecast && latestWithForecast.forecast) {
      const forecastArray = latestWithForecast.forecast as {
        hour: number;
        temperature: number;
      }[];
      forecastToday.push(
        ...forecastArray
          .filter(
            (f: { hour: number; temperature: number }) =>
              f.hour > now.getHours(),
          )
          .map(
            (f: { hour: number; temperature: number }) =>
              ({
                hour: f.hour,
                temperature: f.temperature,
                source: 'forecast',
              }) as HourTemperaturePoint,
          ),
      );
    }

    return [...historical, ...forecastToday];
  }

  async getLast7DaysSummary() {
    // get sunday of current week
    const now = new Date();
    const dayOfWeek = now.getDay();
    const sunday = new Date(now);
    sunday.setHours(0, 0, 0, 0);
    sunday.setDate(now.getDate() - dayOfWeek);

    const fullWeek: { day: string }[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(sunday);
      d.setDate(sunday.getDate() + i);

      fullWeek.push({
        day: d.toISOString().split('T')[0], // YYYY-MM-DD
      });
    }

    const weekData: {
      day: string;
      avgTemperature: number;
      avgHumidity: number;
      avgWindSpeed: number;
      avgPrecipitation: number;
      avgRainProbability: number;
    }[] = await this.weatherModel.aggregate([
      {
        $match: {
          created_at: { $gte: sunday },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$created_at' },
          },
          avgTemperature: { $avg: '$temperature' },
          avgHumidity: { $avg: '$humidity' },
          avgWindSpeed: { $avg: '$wind_speed' },
          avgPrecipitation: { $avg: '$precipitation_mm' },
          avgRainProbability: { $avg: '$rain_probability' },
        },
      },
      {
        $sort: { _id: 1 },
      },
      {
        $limit: 7,
      },
      {
        $project: {
          _id: 0,
          day: '$_id',
          avgTemperature: 1,
          avgHumidity: 1,
          avgWindSpeed: 1,

          avgPrecipitation: 1,
          avgRainProbability: 1,
        },
      },
    ]);

    const merged = fullWeek.map((d) => {
      const found = weekData.find((w) => w.day === d.day);

      return {
        day: d.day,
        avgTemperature: found?.avgTemperature ?? null,
        avgHumidity: found?.avgHumidity ?? null,
        avgWindSpeed: found?.avgWindSpeed ?? null,
        avgPrecipitation: found?.avgPrecipitation ?? null,
        avgRainProbability: found?.avgRainProbability ?? null,
      };
    });

    return merged;
  }

  async getLast4WeeksSummary() {
    // current sunday
    const now = new Date();
    const dayOfWeek = now.getUTCDay();
    const currentSunday = new Date(
      Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate() - dayOfWeek,
        0,
        0,
        0,
        0,
      ),
    );

    // first sunday in the last 4 weeks
    const firstSunday = new Date(currentSunday);
    firstSunday.setUTCDate(currentSunday.getUTCDate() - 7 * 3);

    // last 4 weeks list (as Date objects for easier comparison)
    const weeks: { weekStart: Date; weekStartStr: string }[] = [];
    for (let i = 0; i < 4; i++) {
      const w = new Date(firstSunday);
      w.setUTCDate(firstSunday.getUTCDate() + i * 7);

      weeks.push({
        weekStart: w,
        weekStartStr: w.toISOString().split('T')[0],
      });
    }

    const weeklyData: {
      weekStart: Date;
      avgTemperature: number;
      avgHumidity: number;
      avgWindSpeed: number;
      avgPrecipitation: number;
      avgRainProbability: number;
    }[] = await this.weatherModel.aggregate([
      {
        $match: {
          created_at: { $gte: firstSunday },
        },
      },
      {
        $addFields: {
          weekStart: {
            $dateTrunc: {
              date: '$created_at',
              unit: 'week',
              startOfWeek: 'sunday',
              timezone: 'UTC',
            },
          },
        },
      },
      {
        $group: {
          _id: '$weekStart',
          avgTemperature: { $avg: '$temperature' },
          avgHumidity: { $avg: '$humidity' },
          avgWindSpeed: { $avg: '$wind_speed' },
          avgPrecipitation: { $avg: '$precipitation_mm' },
          avgRainProbability: { $avg: '$rain_probability' },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          weekStart: '$_id',
          avgTemperature: 1,
          avgHumidity: 1,
          avgWindSpeed: 1,
          avgPrecipitation: 1,
          avgRainProbability: 1,
        },
      },
    ]);

    // join aggregate data with basic structure
    const merged = weeks.map((w) => {
      const found = weeklyData.find(
        (week) => week.weekStart.getTime() === w.weekStart.getTime(),
      );

      return {
        weekStart: w.weekStartStr,
        avgTemperature: found?.avgTemperature.toFixed(2) ?? null,
        avgHumidity: found?.avgHumidity.toFixed(2) ?? null,
        avgWindSpeed: found?.avgWindSpeed.toFixed(2) ?? null,
        avgPrecipitation: found?.avgPrecipitation.toFixed(2) ?? null,
        avgRainProbability: found?.avgRainProbability.toFixed(2) ?? null,
      };
    });

    return merged;
  }

  async exportCSV() {
    const data = await this.findAll();

    const header = [
      'temperature',
      'humidity',
      'wind_speed',
      'condition',
      'weather_code',
      'precipitation_mm',
      'rain_probability',
      'source',
      'created_at',
    ];

    const rows = data.map((item) =>
      [
        item.temperature,
        item.humidity,
        item.wind_speed,
        item.condition,
        item.weather_code,
        item.precipitation_mm ?? '',
        item.rain_probability ?? '',
        item.source,
        item.created_at.toISOString(),
      ].join(','),
    );

    return [header.join(','), ...rows].join('\n');
  }

  async exportXLSX() {
    const data = await this.findAll();

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Weather Logs');

    sheet.columns = [
      { header: 'Temperature', key: 'temperature' },
      { header: 'Humidity', key: 'humidity' },
      { header: 'Wind Speed', key: 'wind_speed' },
      { header: 'Condition', key: 'condition' },
      { header: 'Weather Code', key: 'weather_code' },
      { header: 'Precipitation (mm)', key: 'precipitation_mm' },
      { header: 'Rain Probability (%)', key: 'rain_probability' },
      { header: 'Source', key: 'source' },
      { header: 'Created At', key: 'created_at' },
    ];

    data.forEach((row) => {
      sheet.addRow({
        ...row.toObject(),
        created_at: row.created_at.toISOString(),
      });
    });

    return workbook.xlsx.writeBuffer();
  }
}
