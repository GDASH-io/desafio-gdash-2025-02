import { Injectable, Logger } from '@nestjs/common';
import { UsersService } from './users.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class DefaultUserProvider {
  private readonly logger = new Logger(DefaultUserProvider.name);
  constructor(private usersSvc: UsersService, private cfg: ConfigService) {}

  async onModuleInit() {
    const email = this.cfg.get<string>('DEFAULT_USER_EMAIL');
    const password = this.cfg.get<string>('DEFAULT_USER_PASSWORD');
    if (!email || !password) {
      this.logger.log('DEFAULT_USER_* not set — skipping default user creation');
      return;
    }

    const existing = await this.usersSvc.findByEmail(email);
    if (existing) {
      this.logger.log(`Default user ${email} already exists`);
      return;
    }

    try {
      await this.usersSvc.create({ email, password, role: 'admin' });
      this.logger.log(`Default user ${email} created`);
    } catch (err) {
      this.logger.error('Failed to create default user', err);
    }
  }
}
