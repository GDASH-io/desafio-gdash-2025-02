import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ExternalApiService } from './external-api.service';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('external-api')
@Controller('api/external')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ExternalApiController {
  constructor(private readonly externalApiService: ExternalApiService) {}

  @Get('pokemon')
  @ApiOperation({ summary: 'Listar Pokémons com paginação' })
  async getPokemons(@Query('page') page: string = '1', @Query('limit') limit: string = '20') {
    return this.externalApiService.getPokemons(parseInt(page), parseInt(limit));
  }

  @Get('pokemon/:id')
  @ApiOperation({ summary: 'Obter detalhes de um Pokémon' })
  async getPokemon(@Param('id') id: string) {
    return this.externalApiService.getPokemon(id);
  }
}

