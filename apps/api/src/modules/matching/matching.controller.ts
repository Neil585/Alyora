import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ok } from '../../common/api-response';
import { RunMatchingDto } from './dto/run-matching.dto';
import { MatchingService } from './matching.service';

@Controller('matching')
export class MatchingController {
  constructor(private readonly matchingService: MatchingService) {}

  @Post('run')
  runMatching(@Body() dto: RunMatchingDto) {
    return ok(this.matchingService.runMatching(dto));
  }

  @Get('matches')
  listMatches() {
    return ok(this.matchingService.listMatches());
  }

  @Patch('matches/:matchId')
  updateMatch(@Param('matchId') matchId: string, @Body('status') status: string) {
    return ok(this.matchingService.updateMatch(matchId, status));
  }

  @Get('practitioners/:id')
  getPractitioner(@Param('id') id: string) {
    return ok(this.matchingService.getPractitioner(id));
  }
}
