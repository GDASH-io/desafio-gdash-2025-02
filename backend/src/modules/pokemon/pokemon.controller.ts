import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { PokemonService } from './pokemon.service';
import { PokemonQueryDto } from './dto/pokemon-query.dto';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('api/pokemon')
@ApiBearerAuth()
export class PokemonController {
  constructor(private svc: PokemonService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async list(@Query() query: PokemonQueryDto) {
    const page = Math.max(1, parseInt(query.page as string));
    const pageSize = Math.max(1, Math.min(200, parseInt(query.page_size as string)));
    return this.svc.list(page, pageSize);
  }
}
