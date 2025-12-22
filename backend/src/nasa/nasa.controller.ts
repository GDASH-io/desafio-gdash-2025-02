import {Controller, Get, Query, UseGuards} from '@nestjs/common';
import {NasaService} from './nasa.service';
import {AuthGuard} from '@nestjs/passport';
import {NasaResponseDto} from './dto/nasa-response.dto';
import {
   ApiOperation,
   ApiQuery,
   ApiResponse,
   ApiTags,
   ApiBearerAuth,
} from '@nestjs/swagger';

@ApiTags('NASA')
@ApiBearerAuth()
@Controller('nasa')
export class NasaController {
   constructor(private readonly nasaService: NasaService) {
   }

   @UseGuards(AuthGuard('jwt'))
   @Get('asteroids')
   @ApiOperation({summary: 'Listar asteroides (7 dias) com paginação local'})
   @ApiResponse({
      status: 200,
      type: NasaResponseDto,
      description: 'Dados paginados manualmente pelo backend',
   })
   @ApiQuery({
      name: 'page',
      required: false,
      description: 'Página atual (inicia em 0)',
      example: 0,
   })
   @ApiQuery({
      name: 'size',
      required: false,
      description: 'Itens por página',
      example: 20,
   })
   async findAll(
      @Query('page') page?: string,
      @Query('size') size?: string,
   ): Promise<NasaResponseDto> {
      const pageNumber = page ? parseInt(page) : 0;
      const pageSize = size ? parseInt(size) : 20;

      return this.nasaService.getAsteroids(pageNumber, pageSize);
   }
}
