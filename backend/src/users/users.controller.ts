import { Body, Controller, Post } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('api/users')
export class UsersController {
  constructor(private readonly UsersService: UsersService) {}
  @Post('signup')
  signUp(@Body() body: any) {
    const { name, email, password } = body;
    return this.UsersService.signUp(name, email, password);
  }
  @Post('signin')
  signIn(@Body() body: any) {
    const { email, password } = body;
    return this.UsersService.sigIn(email, password);
  }
}
