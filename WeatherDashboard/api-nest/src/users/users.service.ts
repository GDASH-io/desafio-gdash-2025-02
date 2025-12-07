import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { User } from './schemas/userSchema';
import { CreateUserDto } from './dto/createUser.dto';
import { UpdateUserDto } from './dto/updateUser.dto';

export interface PaginatedUsers {
    users: User[];
    totalUsers: number;
    totalPages: number;
    page: number;
    limit: number;
}

@Injectable()
export class UsersService {
    constructor(
        @InjectModel(User.name) private userModel: Model<User>,
    ) {}

   async create(data: CreateUserDto): Promise<User> {
    const existing = await this.userModel.findOne({ email: data.email }).exec();
    if (existing) {
      throw new ConflictException('Email already in use');
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(data.password, salt);

    const createdUser = new this.userModel({
      ...data,
      password: hashedPassword,
    });

    return createdUser.save();
  }

    async findAll(page: number = 1, limit: number = 10, filter?: string): Promise<PaginatedUsers> {
        const query: any = {};
        if (filter) {
            query.$or = [
                { nickname: { $regex: filter, $options: 'i' } },
                { email: { $regex: filter, $options: 'i' } },
            ];
        }
        const [users, totalUsers] = await Promise.all([
            this.userModel.find(query)
                .select('email nickname createdAt -_id')
                .skip((page - 1) * limit)
                .limit(limit)
                .exec(),
            this.userModel.countDocuments(query).exec()
        ]);
        const totalPages = Math.ceil(totalUsers / limit);
        return { users, totalUsers, totalPages, page, limit };
    }

    async findOne(id: string): Promise<User> {
        const user = await this.userModel.findById(id).exec();
        if (!user) {
            throw new NotFoundException(`User with id ${id} not found`);
        }
        return user;
    }

    async update(id: string, data: UpdateUserDto): Promise<User> {
        if (data.password) {
        const salt = await bcrypt.genSalt(10);
        data.password = await bcrypt.hash(data.password, salt);
        }

        const updatedUser = await this.userModel.findByIdAndUpdate(id, data, { new: true }).exec();

        if (!updatedUser) {
        throw new NotFoundException(`User with id ${id} not found`);
        }
        return updatedUser;
    }

    async delete(id: string): Promise<void> {
        const result = await this.userModel.findByIdAndDelete(id).exec();
        if (!result) {
            throw new NotFoundException(`User with id ${id} not found`);
        }
    }

    async findByEmail(email: string): Promise<User | null> {
        return this.userModel.findOne({ email }).exec();
    }
}