import { Injectable } from '@nestjs/common';

@Injectable()
export class DashboardService {
  getHome() {
    return {
      user: {
        firstName: 'Neil',
      },
      todayTracker: {
        hasEntry: false,
      },
      currentScore: {
        overallScore: 6.1,
        trend: 'stable',
      },
      latestSuggestion: {
        id: 'suggestion-weekly-demo',
        type: 'WEEKLY_SUMMARY',
        title: 'Résumé de ta semaine',
      },
      upcomingSession: {
        id: 'session-demo',
        startsAt: '2026-05-20T09:00:00.000Z',
        practitionerName: 'Marie Dupont',
      },
    };
  }

  getPractitioner() {
    return {
      practitioner: {
        id: 'practitioner-demo',
        displayName: 'Marie Dupont',
      },
      upcomingSessions: [],
      pendingRequests: [],
      activeClientsCount: 12,
    };
  }
}
