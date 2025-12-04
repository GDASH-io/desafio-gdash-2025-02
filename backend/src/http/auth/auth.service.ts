import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from 'src/database/schemas/user.schema';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    private jwtService: JwtService,
  ) {}

  async signup(name: string, email: string, password: string) {
    const emailAlreadyExists = await this.userModel.findOne({ email });
    if (emailAlreadyExists) throw new ConflictException('Email já cadastrado');

    const hashed = await bcrypt.hash(password, 6);

    await this.userModel.create({
      name,
      email,
      password: hashed,
    });

    return { message: 'Usuário criado com sucesso.' };
  }

  async signin(email: string, password: string) {
    const user = await this.userModel.findOne({ email });
    if (!user) throw new UnauthorizedException('Credenciais inválidas.');

    const match = await bcrypt.compare(password, user.password);
    if (!match) throw new UnauthorizedException('Credenciais inválidas.');

    const token = this.jwtService.sign({
      sub: user._id,
    });

    return { token };
  }

  async me(userId: string) {
    const user = await this.userModel.findById(userId).lean();
    return user;
  }
}
