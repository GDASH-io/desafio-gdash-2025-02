import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/common/database/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AppService {
  constructor(private prismaService: PrismaService) {}

  async createFistUser() {
    try {
      const findUser = await this.prismaService.user.findUnique({
        where: { phone: process.env.USER_PHONE, status: true },
      });

      if (findUser) {
        return findUser;
      }

      const password = await bcrypt.hash(process.env.USER_PASS, 10);
      const createUser = await this.prismaService.user.create({
        data: {
          name: 'Admin',
          surname: 'Admin',
          email: 'admin@email.com',
          phone: process.env.USER_PHONE || '',
          password,
        },
      });
      return createUser;
    } catch (err) {
      console.error('Error trying create user:', err);
    }
  }
}
