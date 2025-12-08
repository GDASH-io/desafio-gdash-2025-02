import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private userModel: Model<UserDocument>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const existingUser = await this.userModel.findOne({
      email: createUserDto.email,
    });

    if (existingUser) {
      throw new ConflictException('Usuário com este email já existe');
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    const createdUser = new this.userModel({
      ...createUserDto,
      password: hashedPassword,
    });

    return createdUser.save();
  }

  async findAll(): Promise<User[]> {
    return this.userModel.find().select('-password').exec();
  }

  async findOne(id: string): Promise<User | null> {
    const user = await this.userModel.findById(id).select('-password').exec();
    return user ? user.toJSON() : null;
  }

  async findByEmail(email: string): Promise<User | null> {
  const userDocument = await this.userModel.findOne({ email }).select('+password').exec();
    if (!userDocument) {
      return null;
    }
    return userDocument.toObject();
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const updateData: any = { ...updateUserDto };

    if (updateUserDto.password) {
      updateData.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    const updatedUser = await this.userModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .select('-password')
      .exec();

    if (!updatedUser) {
      throw new NotFoundException('Usuário não encontrado');
    }

    return updatedUser;
  }

  async remove(id: string): Promise<void> {
    const result = await this.userModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Usuário não encontrado');
    }
  }

  async createDefaultUser(): Promise<void> {
    const defaultEmail = process.env.DEFAULT_USER_EMAIL || 'admin@example.com';
    const defaultPassword = process.env.DEFAULT_USER_PASSWORD || '123456';

    const existingUser = await this.userModel.findOne({ email: defaultEmail });
    if (existingUser) {
      console.log('Usuário padrão já existe');
      return;
    }

    const hashedPassword = await bcrypt.hash(defaultPassword, 10);
    await this.userModel.create({
      email: defaultEmail,
      password: hashedPassword,
      name: 'Administrador',
      isActive: true,
    });

    console.log(`Usuário padrão criado: ${defaultEmail} / ${defaultPassword}`);
  }
}

