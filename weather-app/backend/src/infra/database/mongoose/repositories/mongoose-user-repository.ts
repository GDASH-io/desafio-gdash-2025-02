import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UserRepository } from '@/domain/user/repositories/user-repository';
import { User } from '@/domain/user/entities/user';
import {
  UserSchema,
  UserDocument,
} from '@/infra/database/mongoose/schemas/user.schema';
import { UserMapper } from '@/infra/database/mongoose/mappers/user-mapper';

@Injectable()
export class MongooseUserRepository implements UserRepository {
  constructor(
    @InjectModel(UserSchema.name)
    private userModel: Model<UserDocument>,
  ) {}

  async create(user: User): Promise<void> {
    const data = UserMapper.toPersistence(user);
    await this.userModel.create(data);
  }

  async findById(id: string): Promise<User | null> {
    const user = await this.userModel.findById(id);

    if (!user) {
      return null;
    }

    return UserMapper.toDomain(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.userModel.findOne({ email });

    if (!user) {
      return null;
    }

    return UserMapper.toDomain(user);
  }

  async findMany(): Promise<User[]> {
    const users = await this.userModel.find().sort({ createdAt: -1 });
    return users.map((user) => UserMapper.toDomain(user));
  }

  async save(user: User): Promise<void> {
    const data = UserMapper.toPersistence(user);
    await this.userModel.findByIdAndUpdate(user.id.toString(), data);
  }

  async delete(id: string): Promise<void> {
    await this.userModel.findByIdAndDelete(id);
  }
}
