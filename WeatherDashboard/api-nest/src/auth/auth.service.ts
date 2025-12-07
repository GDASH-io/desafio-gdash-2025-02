import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { User } from '../users/schemas/userSchema';

@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
    ) {}

    private sanitezeUser(user: User) {
        const object = user.toObject();
        delete object.password;
        return object;
    }

    async validateUser(email: string, password: string): Promise<User> {
        const user = await this.usersService.findByEmail(email);
        if(!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const passwordValid = await bcrypt.compare(password, user.password);
        if (!passwordValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        return user;
    }

    async login(data: LoginDto) {
        const user = await this.validateUser(data.email, data.password);

        const payload = {
            sub: user._id.toString(),
            email: user.email,
            nickname: user.nickname,
        };

        const token = await this.jwtService.signAsync(payload);

        return {
            access_token: token,
            user: this.sanitezeUser(user),
        };
    }
}
