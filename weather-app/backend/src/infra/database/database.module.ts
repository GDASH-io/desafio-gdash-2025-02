import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UserRepository } from '@/domain/user/repositories/user-repository';
import { WeatherRepository } from '@/domain/weather/repositories/weather-repository';
import {
  UserSchema,
  UserMongooseSchema,
} from '@/infra/database/mongoose/schemas/user.schema';
import {
  WeatherLogSchema,
  WeatherLogMongooseSchema,
} from '@/infra/database/mongoose/schemas/weather-log.schema';
import { MongooseUserRepository } from '@/infra/database/mongoose/repositories/mongoose-user-repository';
import { MongooseWeatherRepository } from '@/infra/database/mongoose/repositories/mongoose-weather-repository';
import { EnvModule } from '@/infra/env/env.module';
import { EnvService } from '@/infra/env/env.service';
import { DatabaseSeeder } from '@/infra/database/database-seeder.service';
import { CryptographyModule } from '@/infra/cryptography/cryptography.module';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      imports: [EnvModule],
      inject: [EnvService],
      useFactory: (envService: EnvService) => ({
        uri: envService.get('MONGODB_URI'),
      }),
    }),
    MongooseModule.forFeature([
      { name: UserSchema.name, schema: UserMongooseSchema },
      { name: WeatherLogSchema.name, schema: WeatherLogMongooseSchema },
    ]),
    CryptographyModule,
  ],
  providers: [
    { provide: UserRepository, useClass: MongooseUserRepository },
    { provide: WeatherRepository, useClass: MongooseWeatherRepository },
    DatabaseSeeder,
  ],
  exports: [UserRepository, WeatherRepository],
})
export class DatabaseModule {}
