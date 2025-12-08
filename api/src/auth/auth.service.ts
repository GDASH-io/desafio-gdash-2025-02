import {
  Injectable,
  HttpException,
  HttpStatus,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { LoginDto } from './DTO/login.dto';
import { UserService } from 'src/user/user.service';
import { CreateUserDto } from 'src/user/DTO/create-user.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
  ) {}
  async comparePasswords(
    password: string,
    hashedPassword: string,
  ): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }

  async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  }

  async login(userData: LoginDto<string>) {
    const { email, password } = userData;
    const user = await this.userService.getUserbyEmail(email);
    if (!user) {
      throw new HttpException('Crendeciais inválidas!', HttpStatus.NOT_FOUND);
    }

    const isPasswordValid = await this.comparePasswords(
      password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new HttpException(
        'Crendeciais inválidas!',
        HttpStatus.UNAUTHORIZED,
      );
    }

    const payload = { email: user.email, sub: user._id };
    const accessToken = this.jwtService.sign(payload);
    const userDataWithoutPassword = {
      id: String(user._id),
      email: user.email,
      name: user.name,
    };
    return {
      access_token: accessToken,
      data: userDataWithoutPassword,
    };
  }

  async register(userData: CreateUserDto) {
    const { email } = userData;
    const isUserInUse = await this.userService.getUserbyEmail(email);
    if (isUserInUse) {
      throw new HttpException('E-mail já cadastrado', HttpStatus.CONFLICT);
    }
    const result = await this.userService.createUser(userData);
    return {
      result,
    };
  }
}
