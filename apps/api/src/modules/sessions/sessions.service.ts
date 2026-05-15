import { Injectable } from '@nestjs/common';
import { CreateSessionDto } from './dto/create-session.dto';

@Injectable()
export class SessionsService {
  createSession(dto: CreateSessionDto) {
    return {
      id: 'session-demo',
      status: 'REQUESTED',
      startsAt: dto.startsAt,
    };
  }

  listSessions() {
    return [
      {
        id: 'session-demo',
        status: 'CONFIRMED',
        mode: 'VIDEO',
        startsAt: '2026-05-20T09:00:00.000Z',
        practitioner: {
          displayName: 'Marie Dupont',
        },
      },
    ];
  }

  updateSession(id: string, status: string) {
    return {
      id,
      status,
    };
  }
}
