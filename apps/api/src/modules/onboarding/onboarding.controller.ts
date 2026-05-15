import { Body, Controller, Get, Post } from '@nestjs/common';
import { ok } from '../../common/api-response';
import { SaveOnboardingDto } from './dto/save-onboarding.dto';
import { OnboardingService } from './onboarding.service';

@Controller('onboarding')
export class OnboardingController {
  constructor(private readonly onboardingService: OnboardingService) {}

  @Get('questions')
  getQuestions() {
    return ok(this.onboardingService.getQuestions());
  }

  @Post('answers')
  saveAnswers(@Body() dto: SaveOnboardingDto) {
    return ok(this.onboardingService.saveAnswers(dto));
  }

  @Get('status')
  getStatus() {
    return ok(this.onboardingService.getStatus());
  }
}
