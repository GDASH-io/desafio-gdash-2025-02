import { Injectable } from '@nestjs/common';
import { UsersService } from './users/users.service';

@Injectable()
export class AppService {
  constructor(private readonly usersService: UsersService) { }

  getHello(): string {
    return 'Hello World!';
  }

  async getDebugInfo() {
    const users = await this.usersService.findAll();
    return {
      userCount: users.length,
      users: users.map(u => ({ email: u.email, id: u._id })),
      timestamp: new Date().toISOString()
    };
  }
}
