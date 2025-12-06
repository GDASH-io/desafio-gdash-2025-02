import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { UserRepository } from '@/domain/user/repositories/user-repository';
import { Hasher } from '@/domain/user/cryptography/hasher';
import { EnvService } from '@/infra/env/env.service';
import { User } from '@/domain/user/entities/user';

@Injectable()
export class DatabaseSeeder implements OnModuleInit {
  private readonly logger = new Logger(DatabaseSeeder.name);

  constructor(
    private userRepository: UserRepository,
    private hasher: Hasher,
    private envService: EnvService,
  ) {}

  async onModuleInit() {
    const env = this.envService.get('NODE_ENV');

    if (env === 'development') {
      await this.createDefaultUser();
    } else {
      this.logger.warn('Seeding skipped in production. Run seed manually.');
    }
  }

  private async createDefaultUser() {
    const defaultEmail = this.envService.get('DEFAULT_USER_EMAIL');
    const defaultPassword = this.envService.get('DEFAULT_USER_PASSWORD');

    try {
      const existingUser = await this.userRepository.findByEmail(defaultEmail);

      if (existingUser) {
        this.logger.log('Default user already exists');
        return;
      }

      const hashedPassword = await this.hasher.hash(defaultPassword);

      const user = User.create({
        name: 'Admin',
        email: defaultEmail,
        password: hashedPassword,
        createdAt: new Date(),
      });

      await this.userRepository.create(user);

      this.logger.log('Default user created successfully');
      this.logger.log(`Email: ${defaultEmail}`);
      this.logger.log(`Password: ${defaultPassword}`);
    } catch (error) {
      this.logger.error('Failed to create default user', error);
    }
  }
}
