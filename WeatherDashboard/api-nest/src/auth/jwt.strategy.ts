import { Injectable } from '@nestjs/common';
import { UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';

interface JwtPayload {
    sub: string;
    email: string;
    nickname?: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(
        private readonly userService: UsersService,
        configService: ConfigService
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: configService.get<string>('JWT_SECRET') || 'default_jwt_secret',
        });
    }
    
    async validate(payload: JwtPayload) {

        const user = await this.userService.findOne(payload.sub);
        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        return {
            userId: payload.sub,
            email: payload.email,
            nickname: payload.nickname,
        };
    }
}