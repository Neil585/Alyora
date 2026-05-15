import { Injectable } from '@nestjs/common';
import { RunMatchingDto } from './dto/run-matching.dto';

@Injectable()
export class MatchingService {
  runMatching(_dto: RunMatchingDto) {
    return {
      matches: [this.demoMatch()],
    };
  }

  listMatches() {
    return [this.demoMatch()];
  }

  updateMatch(matchId: string, status: string) {
    return {
      id: matchId,
      status,
    };
  }

  getPractitioner(id: string) {
    return {
      id,
      displayName: 'Marie Dupont',
      title: 'Psychologue',
      bio: 'Accompagnement bienveillant centré sur le stress, la confiance et les transitions.',
      specialties: ['stress', 'confiance'],
      approaches: ['TCC', 'pleine conscience'],
      languages: ['fr'],
      sessionModes: ['VIDEO'],
      priceCents: 7000,
    };
  }

  private demoMatch() {
    return {
      id: 'match-demo',
      status: 'PROPOSED',
      practitioner: {
        id: 'practitioner-demo',
        displayName: 'Marie Dupont',
        title: 'Psychologue',
        specialties: ['stress', 'confiance'],
        sessionModes: ['VIDEO'],
      },
      score: 87.5,
      rank: 1,
      reasons: [
        'Spécialisée sur les enjeux de stress',
        'Disponible en visio',
        'Approche compatible avec tes préférences',
      ],
    };
  }
}
