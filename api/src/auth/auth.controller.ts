import { Controller, Post, HttpStatus, Body } from '@nestjs/common';
import { ResponseDto } from 'src/common/DTO/response.dto';
import { LoginDto } from './DTO/login.dto';
import { AuthService } from './auth.service';
import { CreateUserDto } from 'src/user/DTO/create-user.dto';

@Controller('/v1/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  @Post('/login')
  async login(
    @Body() dataLogin: LoginDto<string>,
  ): Promise<ResponseDto<{ id: string; email: string; name: string }>> {
    const { access_token, data } = await this.authService.login(dataLogin);
    return {
      statusCode: HttpStatus.OK,
      message: 'Login realizado com sucesso',
      data: data,
      token: access_token,
    };
  }

  @Post('/register')
  async register(
    @Body() dataRegister: CreateUserDto,
  ): Promise<ResponseDto<CreateUserDto>> {
    await this.authService.register(dataRegister);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'Cadastro realizado com sucesso',
      data: null,
    };
  }
}
