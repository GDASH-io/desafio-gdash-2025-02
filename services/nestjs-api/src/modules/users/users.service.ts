import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument, UserRole } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

// Type for user without password
type UserWithoutPassword = Omit<User, 'password'>;

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) { }

  async create(createUserDto: CreateUserDto): Promise<UserWithoutPassword> {
    // Check if user already exists
    const existingUser = await this.userModel.findOne({
      email: createUserDto.email.toLowerCase(),
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    const user = new this.userModel({
      ...createUserDto,
      email: createUserDto.email.toLowerCase(),
      password: hashedPassword,
      role: createUserDto.role || UserRole.USER,
      isActive: createUserDto.isActive !== undefined ? createUserDto.isActive : true,
    });

    const saved = await user.save();

    const { password: _, ...result } = saved.toObject();
    this.logger.log(`User created: ${saved.email}`);

    return result as UserWithoutPassword;
  }

  async findAll(page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.userModel
        .find()
        .select('-password')
        .skip(skip)
        .limit(limit)
        .lean(),
      this.userModel.countDocuments(),
    ]);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string): Promise<UserWithoutPassword> {
    const user = await this.userModel.findById(id).select('-password').lean();

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user as UserWithoutPassword;
  }

  async findOneByEmail(email: string): Promise<UserDocument | null> {
    this.logger.log(`🔍 Buscando usuário por email: ${email}`);
    const startTime = Date.now();
    
    try {
      // Use Mongoose model with lean() - simpler and more reliable
      // The connection issue suggests we should use the injected model which handles connection automatically
      this.logger.log(`📡 Executando query com Mongoose (lean, maxTimeMS: 5000)...`);
      
      const userDoc = await this.userModel
        .findOne({ email: email.toLowerCase() })
        .lean()
        .maxTimeMS(5000)
        .exec();
      
      const queryDuration = Date.now() - startTime;
      
      if (!userDoc) {
        this.logger.log(`✅ Busca concluída em ${queryDuration}ms. Usuário não encontrado`);
        return null;
      }
      
      this.logger.log(`✅ Usuário encontrado em ${queryDuration}ms. Email: ${userDoc.email}`);
      
      // Return as plain object (no Mongoose conversion to avoid hanging)
      // The auth service will work with this plain object
      return userDoc as any as UserDocument;
    } catch (error: any) {
      const duration = Date.now() - startTime;
      this.logger.error(`❌ Erro ao buscar usuário após ${duration}ms: ${error.message}`, error.stack);
      return null;
    }
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<UserWithoutPassword> {
    const user = await this.userModel.findById(id);

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    // Check if email is being updated and if it's already taken
    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const existingUser = await this.userModel.findOne({
        email: updateUserDto.email.toLowerCase(),
      });

      if (existingUser) {
        throw new ConflictException('User with this email already exists');
      }
    }

    // Hash password if provided
    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    Object.assign(user, {
      ...updateUserDto,
      email: updateUserDto.email
        ? updateUserDto.email.toLowerCase()
        : user.email,
    });

    const updated = await user.save();
    const { password: _, ...result } = updated.toObject();

    this.logger.log(`User updated: ${updated.email}`);

    return result as UserWithoutPassword;
  }

  async remove(id: string): Promise<void> {
    const user = await this.userModel.findByIdAndDelete(id);

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    this.logger.log(`User deleted: ${user.email}`);
  }
}

