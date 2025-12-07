import { Controller, Get, Param, Query } from '@nestjs/common';
import { ExternalApiService } from './external-api.service';
import { EldenRingBosses, EldenRingBossListResponse } from './external-api.service';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';

@ApiTags('External API - Elden Ring')
@Controller('external-api')
export class ExternalApiController {
    constructor(private readonly externalApiService: ExternalApiService) {}

    @Public()
    @Get('bosses')
    @ApiOperation({ summary: 'Get a list of Elden Ring bosses' })
    @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number for pagination (Starts at 0)' })
    @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Number of items per page' })
    @ApiQuery({ name: 'name', required: false, type: String, description: 'Filter bosses by name' })
    async getBosses(
        @Query('page') page?: number,
        @Query('limit') limit?: number,
        @Query('name') name?: string,
    ): Promise<EldenRingBossListResponse> {
        return this.externalApiService.getBosses({ page, limit, name });
    }

    @Public()
    @Get('bosses/:id')
    @ApiOperation({ summary: 'Get details of a specific Elden Ring boss by ID' })
    async getBossById(@Param('id') id: string): Promise<EldenRingBosses> {
        return this.externalApiService.getBossById(id);
    }
}
