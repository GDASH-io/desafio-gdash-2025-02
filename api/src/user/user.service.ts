import {
  forwardRef,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './Schemas/user.schema';
import { CreateUserDto } from './DTO/create-user.dto';
import { AuthService } from 'src/auth/auth.service';
import { UpdateUserDto } from './DTO/update-user.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
    @Inject(forwardRef(() => AuthService))
    private readonly authService: AuthService,
  ) {}

  async getUserById(userId: string) {
    return this.userModel.findById(userId).select('-password -__v');
  }

  async getUserbyEmail(userEmail: string) {
    return this.userModel.findOne({ email: userEmail }).exec();
  }

  async getUserByName(name: string) {
    return this.userModel.findOne({ name });
  }

  async getUsers() {
    return this.userModel.find({}).select('-password -__v').exec();
  }

  async createUser(user: CreateUserDto) {
    const { password } = user;
    const hashedPassword = await this.authService.hashPassword(password);
    return this.userModel.create({ ...user, password: hashedPassword });
  }

  async updateUser(userId: string, user: UpdateUserDto) {
    const { email, name, password } = user;

    const currentUser = await this.getUserById(userId);
    if (!currentUser) {
      throw new HttpException('Usuário não encontrado.', HttpStatus.NOT_FOUND);
    }

    // --- CHECK EMAIL UNICO ---
    if (email && email !== currentUser.email) {
      const emailExists = await this.getUserbyEmail(email);
      if (emailExists) {
        throw new HttpException(
          'Este email já está em uso.',
          HttpStatus.CONFLICT,
        );
      }
    }

    // --- CHECK NAME UNICO ---
    if (name && name !== currentUser.name) {
      const nameExists = await this.getUserByName(name);
      if (nameExists) {
        throw new HttpException(
          'Este nome de usuário já está em uso.',
          HttpStatus.CONFLICT,
        );
      }
    }

    // --- MONTA O OBJETO updateData SOMENTE COM CAMPOS ALTERADOS ---
    const updateData: Partial<User> = {};

    if (email) updateData.email = email;
    if (name) updateData.name = name;

    if (password) {
      updateData.password = await this.authService.hashPassword(password);
    }

    return this.userModel.findByIdAndUpdate(userId, updateData, { new: true });
  }

  async removeUser(userId: string) {
    return this.userModel.findByIdAndDelete(userId).exec();
  }
}
