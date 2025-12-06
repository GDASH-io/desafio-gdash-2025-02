import { Module } from '@nestjs/common';
import { EnvModule } from '@/infra/env/env.module';
import { AuthModule } from '@/infra/auth/auth.module';
import { HttpModule } from '@/infra/http/http.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { CryptographyModule } from '@/infra/cryptography/cryptography.module';

@Module({
  imports: [
    EnvModule,
    DatabaseModule,
    CryptographyModule,
    AuthModule,
    HttpModule,
  ],
})
export class AppModule {}
