import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  getCurrentUser(@CurrentUser() user: any) {
    return {
      id: user.userId,
      email: user.email,
      name: user.name,
    };
  }

  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  findOne(@CurrentUser() user: any, @Param('id') id: string) {
    if (user.id !== id) {
      throw new ForbiddenException('Você não tem permissão para acessar este usuário');
    }
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  update(@CurrentUser() user: any, @Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    if (user.id !== id) {
      throw new ForbiddenException('Você não tem permissão para atualizar este usuário');
    }
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  remove(@CurrentUser() user: any, @Param('id') id: string) {
    if (user.id !== id) {
      throw new ForbiddenException('Você não tem permissão para remover este usuário');
    }
    return this.usersService.remove(id);
  }
}

