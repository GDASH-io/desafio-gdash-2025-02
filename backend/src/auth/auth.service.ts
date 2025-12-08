import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class AuthService {
  constructor(private users: UsersService) {}

  async validateUser(email: string, password: string) {
    const user = await this.users.findByEmail(email);
    if (!user) return null;
    const bcrypt = await import('bcryptjs');
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return null;
    // return user without passwordHash
    const { passwordHash, ...rest } = (user as any).toObject ? (user as any).toObject() : user;
    return rest;
  }

  signToken(payload: any) {
    const secret = process.env.JWT_SECRET || 'dev-secret';
    const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
    // jsonwebtoken v9 types are strict; cast to appropriate types to satisfy TS
    const secretKey = secret as jwt.Secret;
    const options = { expiresIn } as jwt.SignOptions;
    return jwt.sign(payload as string | object | Buffer, secretKey, options);
  }

  verifyToken(token: string) {
    try {
      const secret = process.env.JWT_SECRET || 'dev-secret';
      return jwt.verify(token, secret);
    } catch (e) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
