import { IsEmail, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class LoginDto {
    @IsEmail()
    @ApiProperty({ example: 'user@example.com', description: 'The email of the user' })
    email: string;

    @IsString()
    @ApiProperty({ example: 'strongPassword123', description: 'The password of the user' })
    password: string;
}