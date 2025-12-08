import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class LoginDto<T> {
  @IsNotEmpty()
  @IsEmail()
  email: T;

  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  password: T;
}
