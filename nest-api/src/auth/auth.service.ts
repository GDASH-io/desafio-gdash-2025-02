import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { User, UserDocument } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginUserDto } from './dto/login-user.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
  ) {}

  async register(createUserDto: CreateUserDto) {
    const { email, password, ...rest } = createUserDto;

    // Verificar se usuário já existe
    const existingUser = await this.userModel.findOne({ email });
    if (existingUser) {
      throw new ConflictException('Email já está em uso');
    }

    // Hash da senha
    const hashedPassword = await bcrypt.hash(password, 10);

    // Criar usuário
    const user = new this.userModel({
      ...rest,
      email,
      password: hashedPassword,
    });

    await user.save();

    // Remover senha do retorno
    const { password: _, ...userWithoutPassword } = user.toObject();
    
    return {
      user: userWithoutPassword,
      token: this.generateToken(user),
    };
  }

  async login(loginUserDto: LoginUserDto) {
    const { email, password } = loginUserDto;

    // Buscar usuário
    const user = await this.userModel.findOne({ email });
    if (!user) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    // Verificar senha
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    // Remover senha do retorno
    const { password: _, ...userWithoutPassword } = user.toObject();
    
    return {
      user: userWithoutPassword,
      token: this.generateToken(user),
    };
  }

  private generateToken(user: UserDocument) {
    const payload = { sub: user._id, email: user.email };
    return this.jwtService.sign(payload);
  }

  async validateUser(userId: string) {
    return this.userModel.findById(userId).select('-password');
  }
}