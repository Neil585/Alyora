import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ok } from '../../common/api-response';
import { UpsertTrackerEntryDto } from './dto/upsert-tracker-entry.dto';
import { TrackerService } from './tracker.service';

@Controller('tracker')
export class TrackerController {
  constructor(private readonly trackerService: TrackerService) {}

  @Post('entries')
  upsertEntry(@Body() dto: UpsertTrackerEntryDto) {
    return ok(this.trackerService.upsertEntry(dto));
  }

  @Get('entries')
  listEntries(@Query('from') from?: string, @Query('to') to?: string) {
    return ok(this.trackerService.listEntries(from, to));
  }

  @Get('today')
  getToday() {
    return ok(this.trackerService.getToday());
  }
}
