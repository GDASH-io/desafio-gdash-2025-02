import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(private usersSvc: UsersService, private jwt: JwtService) {}

  async validateUser(email: string, pass: string) {
    const user = await this.usersSvc.findByEmail(email);
    if (!user) return null;
    const match = await bcrypt.compare(pass, user.password);
    if (!match) return null;
    return user;
  }

  async login(user: any) {
    const payload = { sub: user._id.toString(), email: user.email, role: user.role };
    return { access_token: this.jwt.sign(payload) };
  }
}
