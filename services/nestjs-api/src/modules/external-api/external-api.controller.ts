import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { ExternalApiService } from './external-api.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('external-api')
@Controller('external')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ExternalApiController {
  constructor(private readonly externalApiService: ExternalApiService) {}

  // ========== Pokemon Endpoints ==========

  @Get('pokemon')
  @ApiOperation({
    summary: 'Get list of Pokémons with pagination',
    description: 'Fetches a paginated list of Pokémons from PokéAPI',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  @ApiResponse({
    status: 200,
    description: 'List of Pokémons retrieved successfully',
  })
  async getPokemons(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.externalApiService.getPokemons(
      page ? Number(page) : 1,
      limit ? Number(limit) : 20,
    );
  }

  @Get('pokemon/:id')
  @ApiOperation({
    summary: 'Get Pokémon by ID',
    description: 'Fetches detailed information about a specific Pokémon',
  })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiResponse({
    status: 200,
    description: 'Pokémon details retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Pokémon not found' })
  async getPokemonById(@Param('id', ParseIntPipe) id: number) {
    return this.externalApiService.getPokemonById(id);
  }

  @Get('pokemon/name/:name')
  @ApiOperation({
    summary: 'Get Pokémon by name',
    description: 'Fetches detailed information about a specific Pokémon by name',
  })
  @ApiParam({ name: 'name', type: String, example: 'pikachu' })
  @ApiResponse({
    status: 200,
    description: 'Pokémon details retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Pokémon not found' })
  async getPokemonByName(@Param('name') name: string) {
    return this.externalApiService.getPokemonByName(name);
  }

  // ========== Star Wars Endpoints ==========

  @Get('star-wars/people')
  @ApiOperation({
    summary: 'Get list of Star Wars characters with pagination',
    description: 'Fetches a paginated list of Star Wars characters from SWAPI',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiResponse({
    status: 200,
    description: 'List of Star Wars characters retrieved successfully',
  })
  async getStarWarsPeople(@Query('page') page?: number) {
    return this.externalApiService.getStarWarsPeople(page ? Number(page) : 1);
  }

  @Get('star-wars/people/:id')
  @ApiOperation({
    summary: 'Get Star Wars character by ID',
    description: 'Fetches detailed information about a specific Star Wars character',
  })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiResponse({
    status: 200,
    description: 'Star Wars character details retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Character not found' })
  async getStarWarsPerson(@Param('id', ParseIntPipe) id: number) {
    return this.externalApiService.getStarWarsPerson(id);
  }
}




