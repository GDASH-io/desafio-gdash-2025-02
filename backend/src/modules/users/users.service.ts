import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async create(dto: CreateUserDto) {
    const existing = await this.userModel.findOne({ email: dto.email }).lean();
    if (existing) throw new ConflictException('Email already registered');
    const hashed = await bcrypt.hash(dto.password, 10);
    const user = await this.userModel.create({ email: dto.email, password: hashed, role: dto.role || 'user' });
    return { id: user._id, email: user.email, role: user.role };
  }

  async findByEmail(email: string) {
    return this.userModel.findOne({ email });
  }

  async findById(id: string) {
    return this.userModel.findById(id).select('-password');
  }

  async list() {
    return this.userModel.find().select('-password').lean();
  }

  async update(id: string, dto: UpdateUserDto) {
    const toSave: any = {};
    if (dto.email) toSave.email = dto.email;
    if (dto.password) toSave.password = await bcrypt.hash(dto.password, 10);
    if (dto.role) toSave.role = dto.role;
    const res = await this.userModel.findByIdAndUpdate(id, toSave, { new: true }).select('-password');
    if (!res) throw new NotFoundException('User not found');
    return res;
  }

  async remove(id: string) {
    const res = await this.userModel.findByIdAndDelete(id);
    if (!res) throw new NotFoundException('User not found');
    return { ok: true };
  }
}
