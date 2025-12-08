import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { SwController } from './sw.controller';
import { SwApiService } from './swapi.service';
import { SwService } from './sw.service';

@Module({
  imports: [HttpModule.register({ baseURL: process.env.SWAPI_URL_API })],
  controllers: [SwController],
  providers: [SwApiService, SwService],
  exports: [SwApiService],
})
export class SwModule {}
