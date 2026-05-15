import { Injectable } from '@nestjs/common';
import { SaveOnboardingDto } from './dto/save-onboarding.dto';

@Injectable()
export class OnboardingService {
  getQuestions() {
    return {
      version: 'mvp-1',
      questions: [
        {
          key: 'main_goal',
          type: 'single_select',
          label: 'Qu’aimerais-tu améliorer en priorité ?',
          options: ['stress', 'sommeil', 'confiance', 'relations', 'clarté'],
        },
        {
          key: 'stress_level',
          type: 'slider',
          label: 'Quel est ton niveau de stress ces derniers jours ?',
          min: 0,
          max: 10,
        },
        {
          key: 'preferred_support',
          type: 'multi_select',
          label: 'Quel type de soutien aimerais-tu recevoir ?',
          options: ['exercises', 'weekly_summary', 'practitioner'],
        },
      ],
    };
  }

  saveAnswers(dto: SaveOnboardingDto) {
    const numericAnswers = dto.answers
      .map((answer) => answer.value)
      .filter((value): value is number => typeof value === 'number');
    const average =
      numericAnswers.length > 0
        ? numericAnswers.reduce((sum, value) => sum + value, 0) / numericAnswers.length
        : 5;

    return {
      onboardingCompletedAt: new Date().toISOString(),
      initialScore: {
        moodScore: Math.max(0, 10 - average / 2),
        stressScore: average,
        energyScore: Math.max(0, 10 - average / 3),
        overallScore: Math.round((10 - average / 4) * 10) / 10,
      },
    };
  }

  getStatus() {
    return {
      completed: false,
      completedAt: null,
      missingRequiredConsents: [],
    };
  }
}
