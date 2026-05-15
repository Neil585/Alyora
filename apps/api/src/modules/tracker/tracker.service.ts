import { Injectable } from '@nestjs/common';
import { UpsertTrackerEntryDto } from './dto/upsert-tracker-entry.dto';

@Injectable()
export class TrackerService {
  upsertEntry(dto: UpsertTrackerEntryDto) {
    const overallScore = Math.round(((dto.mood + (10 - dto.stress) + dto.energy) / 3) * 10) / 10;

    return {
      id: 'tracker-demo-entry',
      entryDate: dto.entryDate,
      score: {
        overallScore,
      },
    };
  }

  listEntries(from?: string, to?: string) {
    return [
      {
        id: 'tracker-demo-entry',
        entryDate: to ?? from ?? new Date().toISOString().slice(0, 10),
        mood: 6,
        stress: 5,
        energy: 7,
        emotions: ['calme', 'fatigue'],
        contextTags: ['travail'],
      },
    ];
  }

  getToday() {
    return {
      hasEntry: false,
      entry: null,
    };
  }
}
