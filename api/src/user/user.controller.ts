import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Put,
  Request,
  UseGuards,
} from '@nestjs/common';
import { UserService } from './user.service';
import { UpdateUserDto } from './DTO/update-user.dto';
import { JwtAuthGuard } from 'src/auth/auth.guard';
import { ResponseDto } from 'src/common/DTO/response.dto';
import { User } from './Schemas/user.schema';
import { type AuthenticatedRequest } from './DTO/resquest-user.dto';

@Controller('/v1/user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async getUsers(): Promise<ResponseDto<User[]>> {
    const users = await this.userService.getUsers();
    return {
      statusCode: HttpStatus.OK,
      message: 'Busca de usuários realizado com sucesso',
      data: users,
    };
  }

  @Put()
  @UseGuards(JwtAuthGuard)
  async updateUser(
    @Body() userData: UpdateUserDto,
    @Request() req,
  ): Promise<ResponseDto<UpdateUserDto>> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const { userId } = req.user;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    await this.userService.updateUser(userId, userData);
    return {
      statusCode: HttpStatus.OK,
      message: 'Usuário atualizado com sucesso',
      data: null,
    };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async deleteUser(@Param('id') userId: string) {
    await this.userService.removeUser(userId);
    return {
      statusCode: HttpStatus.OK,
      message: 'Usuário removido com sucesso',
      data: null,
    };
  }

  @Get('/profile')
  @UseGuards(JwtAuthGuard)
  async getUserByToken(
    @Request() req: AuthenticatedRequest,
  ): Promise<ResponseDto<User>> {
    const { userId } = req.user;
    console.log(userId);
    const data = await this.userService.getUserById(userId);

    return {
      statusCode: HttpStatus.OK,
      message: 'Usuário localizado com sucesso.',
      data,
    };
  }
}
