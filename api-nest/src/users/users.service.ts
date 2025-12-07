import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './schema/user.schema';
import { hash } from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}
  private readonly logger = new Logger(UsersService.name);

  async onModuleInit() {
    const adminEmail = 'admin@teste.com';

    const adminExists = await this.userModel.findOne({ email: adminEmail });

    if (!adminExists) {
      this.logger.log(' Criando usuário ADMIN padrão...');

      const passwordHash = await hash('Admin@123', 10);

      const admin = new this.userModel({
        name: 'Administrador',
        email: adminEmail,
        password: passwordHash,
      });

      await admin.save();
      this.logger.log('Usuário ADMIN criado: admin@teste.com / Admin@123');
    } else {
      this.logger.log('Usuário ADMIN já existe. Seed pulado.');
    }
  }

  async create(createUserDto: CreateUserDto) {
    const passwordHash = await hash(createUserDto.password, 10);
    const user = new this.userModel({
      ...createUserDto,
      password: passwordHash,
    });
    return user.save();
  }

  async findAll(): Promise<User[]> {
    return this.userModel.find().exec();
  }

  async findOne(id: string) {
    const user = await this.userModel.findById(id).exec();

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }
    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    if (updateUserDto.password) {
      updateUserDto.password = await hash(updateUserDto.password, 10);
    }

    const updatedUser = await this.userModel
      .findByIdAndUpdate(id, updateUserDto, { new: true })
      .exec();

    if (!updatedUser) {
      throw new NotFoundException('Usuário não encontrado');
    }

    return updatedUser;
  }

  async remove(id: string) {
    const deletedUser = await this.userModel.findByIdAndDelete(id).exec();

    if (!deletedUser) {
      throw new NotFoundException('Usuário não encontrado');
    }

    return { message: 'Usuário deletado com sucesso!' };
  }

  async findByEmailForAuth(email: string) {
    return this.userModel.findOne({ email }).select('+password').exec();
  }
}
