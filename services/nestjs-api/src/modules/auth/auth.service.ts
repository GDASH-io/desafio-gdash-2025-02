import {
  Injectable,
  UnauthorizedException,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';
import { UserRole } from '../users/schemas/user.schema';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';

@Injectable()
export class AuthService implements OnModuleInit {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) { }

  async onModuleInit() {
    // Create default user on startup (non-blocking but with retry)
    this.logger.log('🔄 Iniciando criação de usuário padrão...');
    this.createDefaultUser()
      .then(() => {
        this.logger.log('✅ Usuário padrão criado/verificado com sucesso');
      })
      .catch((error) => {
        this.logger.error(`❌ Erro ao criar usuário padrão: ${error.message}`, error.stack);
        // Retry after 5 seconds
        setTimeout(() => {
          this.logger.log('🔄 Tentando criar usuário padrão novamente...');
          this.createDefaultUser().catch((err) => {
            this.logger.error(`❌ Erro na segunda tentativa: ${err.message}`);
          });
        }, 5000);
      });
  }

  async validateUser(email: string, password: string): Promise<any> {
    this.logger.log(`🔍 Validando usuário: ${email}`);
    
    try {
      this.logger.log(`📞 Buscando usuário no banco de dados...`);
      const user = await this.usersService.findOneByEmail(email);
      this.logger.log(`✅ Usuário encontrado: ${user ? 'Sim' : 'Não'}`);
      
      if (!user || !user.isActive) {
        this.logger.warn(`❌ Usuário não encontrado ou inativo: ${email}`);
        throw new UnauthorizedException('Invalid credentials');
      }

      this.logger.log(`🔐 Comparando senha...`);
      const isPasswordValid = await bcrypt.compare(password, user.password);
      this.logger.log(`✅ Senha válida: ${isPasswordValid}`);
      
      if (!isPasswordValid) {
        this.logger.warn(`❌ Senha inválida para: ${email}`);
        throw new UnauthorizedException('Invalid credentials');
      }

      // Update last login using direct MongoDB update (bypass Mongoose save() to avoid hanging)
      this.logger.log(`💾 Atualizando último login...`);
      try {
        const mongoose = require('mongoose');
        const connection = mongoose.connection;
        if (connection.readyState === 1) {
          await connection.db
            .collection('users')
            .updateOne(
              { _id: user._id },
              { $set: { lastLogin: new Date() } }
            );
          user.lastLogin = new Date(); // Update local object
          this.logger.log(`✅ Último login atualizado`);
        }
      } catch (error: any) {
        this.logger.warn(`⚠️ Erro ao atualizar último login: ${error.message}`);
        // Don't fail login if lastLogin update fails
      }

      // Handle both Mongoose documents and plain objects
      const { password: _, ...result } = (user.toObject ? user.toObject() : user) as any;
      this.logger.log(`✅ Validação concluída com sucesso para: ${email}`);
      return result;
    } catch (error) {
      this.logger.error(`❌ Erro ao validar usuário: ${error.message}`, error.stack);
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Invalid credentials');
    }
  }

  async login(loginDto: LoginDto) {
    this.logger.log(`🔐 Iniciando login para: ${loginDto.email}`);
    
    try {
      this.logger.log(`1️⃣ Validando usuário...`);
      const user = await this.validateUser(loginDto.email, loginDto.password);
      this.logger.log(`✅ Usuário validado`);

      const payload = {
        email: user.email,
        sub: user._id,
        role: user.role,
      };

      this.logger.log(`2️⃣ Gerando tokens...`);
      const accessToken = this.jwtService.sign(payload, {
        secret: this.configService.get<string>('JWT_SECRET'),
        expiresIn: this.configService.get<string>('JWT_EXPIRES_IN') || '15m',
      });
      this.logger.log(`✅ Access token gerado`);

      const refreshToken = this.jwtService.sign(payload, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
        expiresIn:
          this.configService.get<string>('JWT_REFRESH_EXPIRES_IN') || '7d',
      });
      this.logger.log(`✅ Refresh token gerado`);

      this.logger.log(`✅ Login concluído com sucesso para: ${loginDto.email}`);
      return {
        accessToken,
        refreshToken,
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      };
    } catch (error) {
      this.logger.error(`❌ Erro no login: ${error.message}`, error.stack);
      throw error;
    }
  }

  async refreshToken(refreshTokenDto: RefreshTokenDto) {
    try {
      const payload = this.jwtService.verify(refreshTokenDto.refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      });

      const user = await this.usersService.findOneByEmail(payload.email);
      if (!user || !user.isActive) {
        throw new UnauthorizedException('User not found or inactive');
      }

      const newPayload = {
        email: user.email,
        sub: user._id,
        role: user.role,
      };

      const accessToken = this.jwtService.sign(newPayload, {
        secret: this.configService.get<string>('JWT_SECRET'),
        expiresIn: this.configService.get<string>('JWT_EXPIRES_IN') || '15m',
      });

      return {
        accessToken,
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  private async createDefaultUser() {
    try {
      const defaultEmail =
        this.configService.get<string>('DEFAULT_USER_EMAIL') ||
        'admin@gdash.com';
      const defaultPassword =
        this.configService.get<string>('DEFAULT_USER_PASSWORD') ||
        'admin123';
      const defaultName =
        this.configService.get<string>('DEFAULT_USER_NAME') || 'Admin User';

      const existingUser = await this.usersService.findOneByEmail(defaultEmail);
      if (existingUser) {
        this.logger.log(`Default user already exists: ${defaultEmail}`);
        return;
      }

      // Create user with plain password - UsersService will hash it
      await this.usersService.create({
        email: defaultEmail,
        password: defaultPassword, // Plain password - will be hashed in UsersService
        name: defaultName,
        role: UserRole.ADMIN,
        isActive: true,
      });

      this.logger.log(
        `Default user created: ${defaultEmail} / ${defaultPassword}`,
      );
    } catch (error) {
      this.logger.error(`Failed to create default user: ${error.message}`);
    }
  }
}

