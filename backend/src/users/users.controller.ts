import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards } from '@nestjs/common'
import { UsersService } from './users.service'
import { JwtGuard } from '../auth/jwt.guard'

class CreateUserDto {
  email: string
  password: string
  role?: string
}

class UpdateUserDto {
  email?: string
  password?: string
  role?: string
}

@Controller('users')
export class UsersController {
  constructor(private users: UsersService) {}

  @Get()
  @UseGuards(JwtGuard)
  list() {
    return this.users.findAll()
  }

  @Post()
  @UseGuards(JwtGuard)
  create(@Body() dto: CreateUserDto) {
    return this.users.create(dto.email, dto.password, dto.role)
  }

  @Get(':id')
  @UseGuards(JwtGuard)
  get(@Param('id') id: string) {
    return this.users.findById(id)
  }

  @Put(':id')
  @UseGuards(JwtGuard)
  update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.users.update(id, dto)
  }

  @Delete(':id')
  @UseGuards(JwtGuard)
  remove(@Param('id') id: string) {
    return this.users.remove(id)
  }
}

