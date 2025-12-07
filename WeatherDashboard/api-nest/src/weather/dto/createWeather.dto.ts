import { IsNumber, IsString, IsDate, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateWeatherDto {
    @IsNumber()
    @ApiProperty({ description: 'Temperature in Celsius' })
    temperature: number;

    @IsNumber()
    @ApiProperty({ description: 'Humidity percentage' })
    humidity: number;

    @Type(() => Date)
    @IsDate()
    @ApiProperty({ description: 'Date of the weather data' })
    date: Date;

    @IsString()
    @ApiProperty({ description: 'Location of the weather data' })
    location: string;

    @IsNumber()
    @ApiProperty({ description: 'Rainfall amount in millimeters' })
    rain: number;

    @IsOptional()
    @IsNumber()
    @ApiProperty({ description: 'Rain probability percentage', required: false })
    rainProbability?: number;

    @IsOptional()
    @IsNumber()
    @ApiProperty({ description: 'Wind speed in kilometers per hour', required: false })
    windSpeed?: number;

    @IsOptional()
    @IsNumber()
    @ApiProperty({ description: 'Cloud coverage percentage', required: false })
    clouds?: number;
}