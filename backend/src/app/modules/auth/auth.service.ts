import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/common/database/prisma.service';
@Injectable()
export class AuthService {
  constructor(
    readonly prismaService: PrismaService,
    private jwtService: JwtService,
  ) {}

  async singIn(signInDto: { username: string; password: string }) {
    try {
      const user = await this.prismaService.user.findFirst({
        where: {
          phone: signInDto.username,
        },
      });

      if (!user) throw new UnauthorizedException('Usuário não encontrado');

      const compare = await bcrypt.compare(
        signInDto.password,
        user.password || '',
      );

      if (!compare) throw new UnauthorizedException('Senha incorreta');

      return {
        access_token: await this.jwtService.signAsync({
          sub: user.id,
          username: user.phone,
        }),
        user: {
          ...user,
          password: undefined,
        },
      };
    } catch (err) {
      console.log('unexpected error: ', err);
    }
  }
}
