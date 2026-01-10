import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import {
  IsString,
  IsEmail,
  Length,
  IsOptional,
  IsIn,
  Matches,
  IsNotEmpty,
} from 'class-validator'

export class CreateUserDto {
  @ApiProperty({
    example: 'joaão_silva',
    description:
      'Nome de usuário único. Permitido: letras, números, hífen (-) e underscore (_).',
    minLength: 2,
    maxLength: 25,
    pattern: '^[A-Za-z0-9_-]+$',
  })
  @IsNotEmpty({ message: 'O nome de usuário é obrigatório.' })
  @IsString({ message: 'O nome de usuário deve ser uma string.' })
  @Matches(/^[A-Za-z0-9_-]+$/, {
    message: 'Só são permitidos letras, números, "-" e "_"',
  })
  @Length(2, 25, {
    message: 'O nome de usuário deve ter entre 2 e 25 caracteres.',
  })
  @Transform(({ value }) => value.toLowerCase() as string)
  username: string

  @ApiProperty({
    example: 'joao@dominio.com',
    description: 'Endereço de e-mail do usuário (deve ser único).',
  })
  @IsNotEmpty({ message: 'O e-mail é obrigatório.' })
  @IsEmail({}, { message: 'O e-mail informado não é válido.' })
  email: string

  @ApiProperty({
    example: '@Joao123',
    description:
      'Senha de acesso. Deve incluir pelo menos uma maiúscula, uma minúscula, um número e um caractere especial.',
    minLength: 8,
    maxLength: 64,
  })
  @IsNotEmpty({ message: 'A senha é obrigatória.' })
  @IsString({ message: 'A senha deve ser uma string.' })
  @Length(8, 64, { message: 'A senha deve ter entre 8 e 64 caracteres.' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&.,#^()\-_=+]).+$/, {
    message:
      'A senha deve conter pelo menos uma letra maiúscula, uma minúscula, um número e um caractere especial',
  })
  password: string

  @ApiProperty({
    example: 'https://localhost:3000/public/images/default-avatar.png',
    description: 'URL opcional para a imagem de avatar do usuário.',
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString({ message: 'O avatar deve ser uma string (URL ou caminho).' })
  avatar?: string

  @ApiProperty({
    example: 'user',
    description: 'Papel ou nível de permissão do usuário.',
    enum: ['user', 'admin'],
    default: 'user',
    required: false,
  })
  @IsString({ message: 'O papel do usuário deve ser uma string.' })
  @IsIn(['user', 'admin'], { message: 'O papel deve ser "user" ou "admin".' })
  role: string = 'user'
}
