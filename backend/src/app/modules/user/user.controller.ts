import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { UserService } from './user.service';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  create(
    @Body()
    createUserDto: {
      name: string;
      surname: string;
      email: string;
      phone: string;
      password: string;
    },
  ) {
    return this.userService.create(createUserDto);
  }

  @Get()
  findAll() {
    return this.userService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }

  @Put('update')
  update(
    @Body()
    updateUserDto: {
      id: string;
      name: string;
      surname: string;
      email: string;
      phone: string;
    },
  ) {
    return this.userService.update(updateUserDto);
  }

  @Delete('delete/:id')
  delete(@Param('id') id: string) {
    return this.userService.delete(id);
  }
}
