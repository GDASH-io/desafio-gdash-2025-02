import { Controller, Get, Param, Res, Logger } from '@nestjs/common';
import type { Response } from 'express';
import { ExcelService } from './excel.service';

@Controller('weather/export')
export class ExcelController {
  private readonly logger = new Logger(ExcelController.name);

  constructor(private readonly excelService: ExcelService) {
    this.logger.log('✓ ExcelController inicializado');
  }

  @Get('all')
  async exportAll(@Res() res: Response) {
    this.logger.log('[GET /weather/export/all] Solicitando exportação completa');
    
    try {
      await this.excelService.exportAll(res);
      this.logger.log('✓ Exportação completa realizada');
    } catch (error) {
      this.logger.error(`✗ Erro na exportação completa: ${error.message}`);
      
      if (!res.headersSent) {
        res.status(500).json({
          message: 'Erro ao gerar planilha',
          error: error.message,
        });
      }
    }
  }

  @Get('day/:date')
  async exportByDay(@Param('date') date: string, @Res() res: Response) {
    this.logger.log(`[GET /weather/export/day/${date}] Solicitando exportação do dia`);
    
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      this.logger.warn(`✗ Data inválida fornecida: ${date}`);
      
      return res.status(400).json({
        message: 'Formato de data inválido',
        expected: 'YYYY-MM-DD',
        received: date,
      });
    }
    
    try {
      await this.excelService.exportByDay(date, res);
      this.logger.log(`✓ Exportação do dia ${date} realizada`);
    } catch (error) {
      this.logger.error(`✗ Erro na exportação do dia ${date}: ${error.message}`);
    }
  }

  @Get('available-dates')
  async getAvailableDates(@Res() res: Response) {
    this.logger.log('[GET /weather/export/available-dates] Listando datas disponíveis');
    
    try {
      await this.excelService.getAvailableDates(res);
      this.logger.log('✓ Lista de datas retornada');
    } catch (error) {
      this.logger.error(`✗ Erro ao listar datas: ${error.message}`);
      
      if (!res.headersSent) {
        res.status(500).json({
          message: 'Erro ao buscar datas disponíveis',
          error: error.message,
        });
      }
    }
  }
}