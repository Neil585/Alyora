import { Injectable } from '@nestjs/common';

@Injectable()
export class ScoringService {
  getCurrentScore() {
    return {
      overallScore: 6.1,
      dimensions: {
        mood: 6.2,
        stress: 5,
        energy: 6.8,
        sleep: 6,
        social: 4.4,
        selfConfidence: 6.1,
      },
      trend: 'stable',
      computedAt: new Date().toISOString(),
    };
  }

  getHistory() {
    return {
      points: [
        {
          date: new Date().toISOString().slice(0, 10),
          overallScore: 6.1,
          moodScore: 6.2,
          stressScore: 5,
        },
      ],
    };
  }
}
