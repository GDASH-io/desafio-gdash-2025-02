import { IsInt, IsOptional, IsString } from 'class-validator';

export class ResponseDto<T> {
  @IsInt()
  statusCode: number;

  @IsString()
  message: string;

  @IsOptional()
  data?: T | null;

  @IsOptional()
  @IsString()
  error?: string;

  @IsOptional()
  @IsString()
  token?: string;
}
