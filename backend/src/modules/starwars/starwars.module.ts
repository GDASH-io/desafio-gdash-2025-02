import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { StarWarsService } from './starwars.service';
import { StarWarsController } from './starwars.controller';

@Module({
  imports: [HttpModule],
  controllers: [StarWarsController],
  providers: [StarWarsService],
})
export class StarWarsModule {}
