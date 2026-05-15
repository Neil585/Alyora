import { Controller, Get } from '@nestjs/common';
import { ok } from '../../common/api-response';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('home')
  getHome() {
    return ok(this.dashboardService.getHome());
  }

  @Get('practitioner')
  getPractitioner() {
    return ok(this.dashboardService.getPractitioner());
  }
}
