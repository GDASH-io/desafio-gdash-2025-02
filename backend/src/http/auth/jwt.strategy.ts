import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: any) => {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-member-access
          return req?.cookies?.token;
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: 'default_secret',
      algorithms: ['HS256'],
    });
  }

  validate(payload: { sub: string }) {
    return { sub: payload.sub };
  }
}
