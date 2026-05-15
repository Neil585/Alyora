import { Body, Controller, Get, Post } from '@nestjs/common';
import { ok } from '../../common/api-response';
import { AuthService } from './auth.service';
import { BootstrapAuthDto } from './dto/bootstrap-auth.dto';
import { SaveConsentsDto } from './dto/save-consents.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('bootstrap')
  bootstrap(@Body() dto: BootstrapAuthDto) {
    return ok(this.authService.bootstrap(dto));
  }

  @Get('me')
  me() {
    return ok(this.authService.me());
  }

  @Post('consents')
  saveConsents(@Body() dto: SaveConsentsDto) {
    return ok(this.authService.saveConsents(dto));
  }

  @Post('delete-account')
  deleteAccount() {
    return ok(this.authService.deleteAccount());
  }
}
