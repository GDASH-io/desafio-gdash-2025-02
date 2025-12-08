import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Wheather } from './schemas/wheather.schema';
import { CreateDataWeatherDto } from './DTO/create-wheather.dto';

@Injectable()
export class WeatherService {
  constructor(
    @InjectModel(Wheather.name) private wheatherModel: Model<Wheather>,
  ) {}

  async saveData(dataWheather: CreateDataWeatherDto): Promise<Wheather> {
    const currentDate = new Date();
    const result = this.wheatherModel.create({
      ...dataWheather,
      timestamp: currentDate,
    });
    return result;
  }

  async getData(): Promise<Wheather[]> {
    return this.wheatherModel.find().select('-__v -timestamp');
  }

  async exportData(): Promise<string> {
    const logsData = await this.getData();

    if (!logsData || logsData.length === 0) {
      return '';
    }

    const headers = Object.keys(logsData[0].toObject()).filter((header) => {
      if (header !== '_id' && header !== '__v' && header !== 'timestamp')
        return header;
    });

    const headerRow = headers.join(',');

    const csvLines: string[] = logsData.map((logDocument) => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      const values = headers.map((key) => logDocument[key]);
      return values.join(',');
    });

    const csvContent = [headerRow, ...csvLines].join('\n');

    return csvContent;
  }
}
