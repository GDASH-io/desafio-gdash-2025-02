import { Controller, Get, Post, Body, Param, Delete, Put, UseGuards, Request, NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('api/users')
@ApiBearerAuth()
export class UsersController {
  constructor(private usersSvc: UsersService) {}

  @Post()
  async create(@Body() dto: CreateUserDto) {
    return this.usersSvc.create(dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async list() {
    return this.usersSvc.list();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getOne(@Param('id') id: string) {
    const u = await this.usersSvc.findById(id);
    if (!u) throw new NotFoundException('User not found');
    return u;
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.usersSvc.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async remove(@Param('id') id: string) {
    return this.usersSvc.remove(id);
  }
}
