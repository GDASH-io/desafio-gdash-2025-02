import {
  Body,
  Controller,
  HttpStatus,
  Post,
  Get,
  Header,
  UseGuards,
} from '@nestjs/common';
import { CreateDataWeatherDto } from './DTO/create-wheather.dto';
import { Wheather } from './schemas/wheather.schema';
import { WeatherService } from './weather.service';
import { ResponseDto } from 'src/common/DTO/response.dto';
import { console } from 'inspector';
import { JwtAuthGuard } from 'src/auth/auth.guard';

@Controller('/v1/weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Post()
  async postDataWeather(
    @Body() dataWeather: CreateDataWeatherDto,
  ): Promise<ResponseDto<Wheather>> {
    try {
      const result = await this.weatherService.saveData(dataWeather);
      console.log(result);
      console.log(
        new Date().toISOString(),
        '- Recebeu dados do serviço worker',
      );

      return {
        statusCode: HttpStatus.CREATED,
        message: 'Weather data created successfully',
        data: result,
      };
    } catch (error) {
      console.log(new Date().toISOString(), ' - ', error);
      throw new Error('An error occurred while retrieving the weather data'); //Ele faz tratamento automático do erro
    }
  }

  @Get('/logs')
  @UseGuards(JwtAuthGuard)
  async getWeatherData(): Promise<ResponseDto<Wheather[]>> {
    try {
      const data = await this.weatherService.getData();
      // console.log(data);
      console.log(
        new Date().toISOString(),
        '- Pega dados do clima banco de dados',
      );

      return {
        statusCode: HttpStatus.CREATED,
        message: 'Weather data created successfully',
        data,
      };
    } catch (error) {
      console.log(new Date().toISOString(), ' - ', error);
      throw new Error('An error occurred while retrieving the weather data');
    }
  }

  @Get('/logs/export')
  @UseGuards(JwtAuthGuard)
  @Header('Content-Type', 'text/csv') //Retorno conteúdo
  @Header('Content-Disposition', 'attachment; filename="dados_exportados.csv"') //Cabeçalho para baixar csv
  async exportWheatherData(): Promise<string> {
    const csvContent = await this.weatherService.exportData();
    return csvContent;
  }
}
