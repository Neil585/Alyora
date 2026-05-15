import { Injectable } from '@nestjs/common';
import { BootstrapAuthDto } from './dto/bootstrap-auth.dto';
import { ConsentTypeDto, SaveConsentsDto } from './dto/save-consents.dto';

@Injectable()
export class AuthService {
  bootstrap(dto: BootstrapAuthDto) {
    return {
      user: {
        id: dto.supabaseAuthId,
        email: dto.email,
        role: 'USER',
        locale: dto.locale ?? 'fr-FR',
        timezone: dto.timezone ?? 'Europe/Paris',
        onboardingCompleted: false,
      },
    };
  }

  me() {
    return {
      id: 'demo-user',
      email: 'demo@alyora.app',
      role: 'USER',
      status: 'ACTIVE',
      firstName: 'Neil',
      onboardingCompletedAt: null,
    };
  }

  saveConsents(dto: SaveConsentsDto) {
    const required = new Set<ConsentTypeDto>([
      'TERMS',
      'PRIVACY',
      'AI_PROCESSING',
      'HEALTH_DATA',
    ]);
    const accepted = new Set(
      dto.consents.filter((consent) => consent.accepted).map((consent) => consent.type),
    );

    return {
      acceptedRequiredConsents: [...required].every((type) => accepted.has(type)),
    };
  }

  deleteAccount() {
    const scheduledDeletionAt = new Date();
    scheduledDeletionAt.setDate(scheduledDeletionAt.getDate() + 30);

    return {
      scheduledDeletionAt: scheduledDeletionAt.toISOString(),
    };
  }
}
