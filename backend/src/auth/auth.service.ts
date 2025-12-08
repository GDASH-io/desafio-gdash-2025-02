import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User } from './user.schema';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name)
    private userModel: Model<User>,
    private jwt: JwtService,
  ) {}

  // Criar admin automaticamente
  async ensureAdminUser() {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
    const adminPass = process.env.ADMIN_PASSWORD || '123456';

    const exists = await this.userModel.findOne({ email: adminEmail });

    if (!exists) {
      const hash = await bcrypt.hash(adminPass, 10);

      await this.userModel.create({
        email: adminEmail,
        name: 'Administrador',
        passwordHash: hash,
        role: 'admin',
      });

      console.log(`Administrador criado: ${adminEmail} / ${adminPass}`);
    }
  }

  // Validar login
  async validateUser(email: string, password: string) {
    const user = await this.userModel.findOne({ email });

    if (!user) throw new UnauthorizedException('Credenciais inválidas');

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Credenciais inválidas');

    return user;
  }

  // Retornar token
  async login(email: string, password: string) {
    const user = await this.validateUser(email, password);

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    return {
      access_token: this.jwt.sign(payload),
    };
  }
}
