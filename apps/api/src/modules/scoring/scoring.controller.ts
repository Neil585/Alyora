import { Controller, Get, Query } from '@nestjs/common';
import { ok } from '../../common/api-response';
import { ScoringService } from './scoring.service';

@Controller('scoring')
export class ScoringController {
  constructor(private readonly scoringService: ScoringService) {}

  @Get('current')
  getCurrentScore() {
    return ok(this.scoringService.getCurrentScore());
  }

  @Get('history')
  getHistory(@Query('period') _period = '30d') {
    return ok(this.scoringService.getHistory());
  }
}
