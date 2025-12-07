import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
    @IsEmail()
    @ApiProperty({ example: 'user@example.com', description: 'The email of the user' })
    email: string;

    @IsString()
    @MinLength(6)
    @ApiProperty({ example: 'strongPassword123', description: 'The password of the user' })
    password: string;

    @IsString()
    @ApiProperty({ example: 'nickname123', description: 'The nickname of the user' })
    nickname: string;
}