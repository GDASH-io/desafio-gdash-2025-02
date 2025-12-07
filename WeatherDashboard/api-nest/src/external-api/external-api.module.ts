import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ExternalApiController } from './external-api.controller';
import { ExternalApiService } from './external-api.service';

@Module({
  imports: [HttpModule],
  controllers: [ExternalApiController],
  providers: [ExternalApiService]
})
export class ExternalApiModule {}
