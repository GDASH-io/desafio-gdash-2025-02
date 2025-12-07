import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
    ) { }

    async validateUser(email: string, pass: string): Promise<any> {
        const user = await this.usersService.findOne(email);
        if (!user) {
            console.log(`Login falhou: Usuário não encontrado para email ${email}`);
            return null;
        }
        const isMatch = await bcrypt.compare(pass, user.password);
        if (!isMatch) {
            console.log(`Login falhou: Senha incorreta para usuário ${email}`);
            // Log do hash para debug (remover em produção)
            console.log(`Hash no banco: ${user.password}`);
        }
        if (user && isMatch) {
            const { password, ...result } = (user as any).toObject();
            return result;
        }
        return null;
    }

    async login(user: any) {
        const payload = { email: user.email, sub: user._id };
        return {
            access_token: this.jwtService.sign(payload),
        };
    }
}
