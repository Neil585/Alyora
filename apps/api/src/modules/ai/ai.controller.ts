import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ok } from '../../common/api-response';
import { AiService } from './ai.service';
import { SessionPreparationDto } from './dto/session-preparation.dto';
import { WeeklySummaryDto } from './dto/weekly-summary.dto';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('weekly-summary')
  weeklySummary(@Body() dto: WeeklySummaryDto) {
    return ok(this.aiService.weeklySummary(dto));
  }

  @Post('session-preparation')
  sessionPreparation(@Body() dto: SessionPreparationDto) {
    return ok(this.aiService.sessionPreparation(dto));
  }

  @Get('suggestions')
  listSuggestions() {
    return ok(this.aiService.listSuggestions());
  }

  @Patch('suggestions/:id')
  updateSuggestion(@Param('id') id: string, @Body('status') status: string) {
    return ok(this.aiService.updateSuggestion(id, status));
  }
}
