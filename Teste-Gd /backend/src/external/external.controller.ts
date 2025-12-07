import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ExternalService } from './external.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('external')
@UseGuards(JwtAuthGuard)
export class ExternalController {
    constructor(private readonly externalService: ExternalService) { }

    @Get('teams')
    async findAll(@Query('limit') limit: number, @Query('offset') offset: number) {
        return this.externalService.findAll(limit, offset);
    }

    @Get('teams/:name')
    async findOne(@Param('name') name: string) {
        return this.externalService.findOne(name);
    }
}

