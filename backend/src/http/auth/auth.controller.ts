import { Body, Controller, Post, Req, Res, Get } from '@nestjs/common';
import { AuthService } from './auth.service';
import type { SignInDTO } from '../dto/sign-in.dto';
import type { Response } from 'express';
import { Public } from './public';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Get('me')
  async me(@Req() req: { user: { sub: string } }) {
    return this.authService.me(req.user.sub);
  }

  @Public()
  @Post('sign-up')
  signup(@Body() body: { name: string; email: string; password: string }) {
    return this.authService.signup(body.name, body.email, body.password);
  }

  @Public()
  @Post('sign-in')
  async signin(
    @Body() body: SignInDTO,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { token } = await this.authService.signin(body.email, body.password);

    res.cookie('token', token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 7, //
    });

    return { token };
  }

  @Post('logout')
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('token', {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
    });
    return { message: 'Logged out' };
  }
}
