import { Controller, Get, Param } from '@nestjs/common';
import { Public } from '../auth/public.decorator';
import { SwService } from './sw.service';

@Controller('sw')
export class SwController {
  constructor(private readonly swService: SwService) {}

  @Public()
  @Get()
  findAll() {
    return this.swService.findAll();
  }

  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.swService.findOne(id);
  }
}
