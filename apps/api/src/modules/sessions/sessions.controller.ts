import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ok } from '../../common/api-response';
import { CreateSessionDto } from './dto/create-session.dto';
import { SessionsService } from './sessions.service';

@Controller('sessions')
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Post()
  createSession(@Body() dto: CreateSessionDto) {
    return ok(this.sessionsService.createSession(dto));
  }

  @Get()
  listSessions() {
    return ok(this.sessionsService.listSessions());
  }

  @Patch(':id')
  updateSession(@Param('id') id: string, @Body('status') status: string) {
    return ok(this.sessionsService.updateSession(id, status));
  }
}
