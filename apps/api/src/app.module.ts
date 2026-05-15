import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AiModule } from './modules/ai/ai.module';
import { AuthModule } from './modules/auth/auth.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { HealthModule } from './modules/health/health.module';
import { MatchingModule } from './modules/matching/matching.module';
import { OnboardingModule } from './modules/onboarding/onboarding.module';
import { PrismaModule } from './modules/prisma/prisma.module';
import { ScoringModule } from './modules/scoring/scoring.module';
import { SessionsModule } from './modules/sessions/sessions.module';
import { TrackerModule } from './modules/tracker/tracker.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    HealthModule,
    AuthModule,
    OnboardingModule,
    TrackerModule,
    ScoringModule,
    MatchingModule,
    AiModule,
    SessionsModule,
    DashboardModule,
  ],
})
export class AppModule {}
