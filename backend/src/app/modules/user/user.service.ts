import { BadGatewayException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/common/database/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(private prismaService: PrismaService) {}
  async create(createUserDto: {
    name: string;
    surname: string;
    email: string;
    phone: string;
    password: string;
  }) {
    try {
      const findUser = await this.prismaService.user.findUnique({
        where: { phone: createUserDto.phone, status: true },
      });

      if (findUser) {
        throw new BadGatewayException('User already exists');
      }

      const password = await bcrypt.hash(createUserDto.password, 10);
      const createUser = await this.prismaService.user.create({
        data: {
          name: createUserDto.name,
          surname: createUserDto.surname,
          email: createUserDto.email,
          phone: createUserDto.phone,
          password,
        },
      });
      return createUser;
    } catch (err) {
      console.error('Error trying create user:', err);
    }
  }

  async findAll() {
    try {
      const findAllUsers = await this.prismaService.user.findMany({
        where: { status: true },
      });
      return findAllUsers;
    } catch (err) {
      console.error('Error trying find users:', err);
    }
  }

  async findOne(id: string) {
    try {
      const user = await this.prismaService.user.findUnique({
        where: { status: true, id: Number(id) },
      });
      return user;
    } catch (err) {
      console.error('Error trying find user:', err);
    }
  }

  async update(updateUserDto: {
    id: string;
    name: string;
    surname: string;
    email: string;
    phone: string;
  }) {
    try {
      const updateUser = await this.prismaService.user.update({
        where: { id: Number(updateUserDto.id) },
        data: {
          name: updateUserDto.name,
          surname: updateUserDto.surname,
          email: updateUserDto.email,
          phone: updateUserDto.phone,
        },
      });
      return updateUser;
    } catch (err) {
      console.error('Error trying update user:', err);
    }
  }

  async delete(id: string) {
    try {
      const deleteUSer = await this.prismaService.user.update({
        where: { id: Number(id) },
        data: { status: false },
      });
      return deleteUSer;
    } catch (err) {
      console.error('Error trying delete user:', err);
    }
  }
}
