import { Injectable } from '@nestjs/common';
import { SessionPreparationDto } from './dto/session-preparation.dto';
import { WeeklySummaryDto } from './dto/weekly-summary.dto';

@Injectable()
export class AiService {
  weeklySummary(dto: WeeklySummaryDto) {
    return {
      suggestionId: `weekly-${dto.weekStart}`,
      status: 'GENERATED',
      content: {
        resume:
          'Ta semaine montre une dynamique globalement stable, avec quelques variations autour des journées les plus chargées.',
        point_positif: 'Tu as identifié des moments où les pauses semblent t’aider à retrouver du calme.',
        zone_attention:
          'Le stress paraît plus présent dans certains contextes de travail ; cela peut être observé avec douceur.',
      },
    };
  }

  sessionPreparation(dto: SessionPreparationDto) {
    return {
      suggestionId: `session-prep-${dto.sessionId}`,
      content: {
        intention:
          'Clarifier ce qui te met sous pression et repérer ce qui t’aide déjà à retrouver du calme.',
        points_a_partager: [
          'Les contextes où le stress augmente',
          'Les moments de pause qui ont aidé récemment',
          dto.userNotes ?? 'Ce que tu aimerais prioriser pendant la séance',
        ],
        questions_possibles: [
          'Qu’est-ce qui me fatigue le plus dans cette situation ?',
          'De quoi ai-je besoin pour sortir de la séance avec plus de clarté ?',
        ],
        rappel_bienveillant:
          'Tu n’as pas besoin d’avoir tout compris avant la séance ; quelques repères suffisent déjà.',
      },
    };
  }

  listSuggestions() {
    return [
      {
        id: 'suggestion-weekly-demo',
        type: 'WEEKLY_SUMMARY',
        status: 'GENERATED',
        title: 'Résumé de ta semaine',
        content: {},
      },
    ];
  }

  updateSuggestion(id: string, status: string) {
    return {
      id,
      status,
    };
  }
}
