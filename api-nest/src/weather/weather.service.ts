import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateWeatherDto } from './dto/create-weather.dto';
import { UpdateWeatherDto } from './dto/update-weather.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Weather } from './schema/weather.schema';
import { Model } from 'mongoose';

@Injectable()
export class WeatherService {
  constructor(
    @InjectModel(Weather.name) private weatherModel: Model<Weather>,
  ) {}

  async create(createWeatherDto: CreateWeatherDto) {
    const cityAlreadyExist = await this.weatherModel.findOne({
      city: createWeatherDto.city,
      timestamp: createWeatherDto.timestamp,
    });

    if (cityAlreadyExist) {
      return {
        data: cityAlreadyExist,
        message: 'Dado duplicado ignorado',
      };
    }

    const weather = new this.weatherModel(createWeatherDto);
    return weather.save();
  }

  async findAll() {
    return await this.weatherModel.find().sort({ timestamp: -1 }).exec();
  }

  async findOne(id: string) {
    const cityWeather = await this.weatherModel.findById(id).exec();
    if (!cityWeather) {
      throw new HttpException('Registro não encontrado', HttpStatus.NOT_FOUND);
    }
    return cityWeather;
  }

  async update(id: string, updateWeatherDto: UpdateWeatherDto) {
    const cityWeather = await this.weatherModel.findByIdAndUpdate(
      id,
      updateWeatherDto,
      { new: true },
    );
    if (!cityWeather) {
      throw new HttpException('Registro não encontrado', HttpStatus.NOT_FOUND);
    }
    return cityWeather;
  }

  async remove(id: string) {
    const deletedCity = await this.weatherModel.findByIdAndDelete(id).exec();
    if (!deletedCity) {
      throw new HttpException('Registro não encontrado', HttpStatus.NOT_FOUND);
    }
    return { message: 'Registro deletado com sucesso!' };
  }

  async findLatest(limit: number): Promise<Weather[]> {
    return this.weatherModel.find().sort({ timestamp: -1 }).limit(limit).exec();
  }
}
