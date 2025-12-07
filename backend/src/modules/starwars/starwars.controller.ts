import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { StarWarsService } from './starwars.service';
import { SwapiQueryDto } from './dto/swapi-query.dto';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('api/swapi')
@ApiBearerAuth()
export class StarWarsController {
  constructor(private svc: StarWarsService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async list(@Query() query: SwapiQueryDto) {
    const page = Math.max(1, parseInt(query.page as string));
    return this.svc.list(page);
  }
}
