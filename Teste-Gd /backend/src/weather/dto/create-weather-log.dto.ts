import { IsNumber, IsString, IsOptional } from 'class-validator';

export class CreateWeatherLogDto {
    @IsNumber()
    temperature: number;

    @IsNumber()
    rain: number;

    @IsNumber()
    @IsOptional()
    windSpeed?: number;

    @IsNumber()
    @IsOptional()
    apparentTemperature?: number;

    @IsString()
    source: string;
}
