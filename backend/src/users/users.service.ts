import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { UserDocument } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(@InjectModel('User') private userModel: Model<UserDocument>) {}

  async create(dto: CreateUserDto) {
    const password = dto.password || Math.random().toString(36).slice(-8);
    const passwordHash = await bcrypt.hash(password, 10);
    const created = new this.userModel({
      email: dto.email,
      name: dto.name,
      passwordHash,
      role: dto.role || 'user',
    });
    const saved = await created.save();
    // don't return passwordHash
    const obj = saved.toObject();
    delete obj.passwordHash;
    return obj;
  }

  async findAll() {
    return this.userModel.find().select('-passwordHash').lean();
  }

  async findById(id: string) {
    const u = await this.userModel.findById(id).select('-passwordHash').lean();
    if (!u) throw new NotFoundException('User not found');
    return u;
  }

  async findByEmail(email: string) {
    return this.userModel.findOne({ email }).exec();
  }

  async update(id: string, dto: UpdateUserDto) {
    const update: any = { ...dto };
    if (dto.password) {
      update.passwordHash = await bcrypt.hash(dto.password, 10);
      delete update.password;
    }
    const u = await this.userModel.findByIdAndUpdate(id, update, { new: true }).select('-passwordHash').lean();
    if (!u) throw new NotFoundException('User not found');
    return u;
  }

  async remove(id: string) {
    const res = await this.userModel.findByIdAndDelete(id).lean();
    if (!res) throw new NotFoundException('User not found');
    return { success: true };
  }

  async ensureAdmin(email: string, password: string, name = 'Admin') {
    const existing = await this.userModel.findOne({ email }).exec();
    // Prefer explicit ADMIN_PASSWORD env (if provided) for default admin
    const adminPasswordEnv = process.env.ADMIN_PASSWORD;
    const passwordHash = adminPasswordEnv ? await bcrypt.hash(adminPasswordEnv, 10) : await bcrypt.hash(password, 10);
    if (existing) {
      existing.passwordHash = passwordHash;
      existing.name = name;
      existing.role = existing.role || 'admin';
      await existing.save();
      return;
    }
    const created = new this.userModel({ email, name, passwordHash, role: 'admin' });
    await created.save();
    return;
  }
}
