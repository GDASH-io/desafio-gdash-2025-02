import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { randomBytes, scrypt as _scrypt, hash } from 'crypto';
import { Model } from 'mongoose';
import { promisify } from 'util';
import { Users, UsersDocument } from './schemas/users.schema';
const scrypt = promisify(_scrypt);
@Injectable()
export class UsersService {
  constructor(
    @InjectModel(Users.name) private userModel: Model<UsersDocument>,
    private readonly jwtService: JwtService,
  ) {}
  async onModuleInit() {
    const name = process.env.DEFAULT_NAME;
    const email = process.env.DEFAULT_EMAIL;
    const password = process.env.DEFAULT_PASSWORD ?? '1234';

    const userExist = await this.userModel.findOne({ email });

    if (!userExist) {
      const salt = randomBytes(8).toString('hex');
      const hash = (await scrypt(password, salt, 32)) as Buffer;
      const saltAndHash = `${salt}.${hash.toString('hex')}`;

      await this.userModel.create({
        name,
        email,
        password: saltAndHash,
      });

      console.log('✅ Usuário padrão criado:', email);
    } else {
      console.log('ℹ️ Usuário padrão já existe');
    }
  }

  async signUp(name: string, email: string, password: string) {
    const checkExistUser = await this.userModel.findOne({ email });

    if (checkExistUser) {
      return new BadRequestException('email in use');
    }
    const salt = randomBytes(8).toString('hex');
    const hash = (await scrypt(password, salt, 32)) as Buffer;
    const saltAndHash = `${salt}.${hash.toString('hex')}`;

    const user = await this.userModel.create({
      name,
      email,
      password: saltAndHash,
    });

    const { password: _, ...result } = user.toObject();
    console.log(user);
    return result;
  }
  async sigIn(email: string, password: string) {
    const user = await this.userModel.findOne({ email });
    if (!user) {
      return new UnauthorizedException('Invalid credentials');
    }
    const [salt, storedHash] = user.password.split('.');
    const hash = (await scrypt(password, salt, 32)) as Buffer;
    if (storedHash != hash.toString('hex')) {
      return new UnauthorizedException('Invalid credentials');
    }
    console.log('Signied:', user);
    const payload = { username: email, sub: user.id };
    return {
      acessToken: this.jwtService.sign(payload),

      user: {
        id: user.id,
        email: user.email,
      },
    };
  }
}
