import { Body, Controller, Delete, Get, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { DuoService } from './duo.service';
import { JoinDuoDto } from './dto/join-duo.dto';

@UseGuards(JwtAuthGuard)
@Controller('duo')
export class DuoController {
  constructor(private readonly duo: DuoService) {}

  @Get()
  getMyDuo(@CurrentUser() userId: string) {
    return this.duo.getMyDuo(userId);
  }

  @Post('invite')
  createInvite(@CurrentUser() userId: string) {
    return this.duo.createInvite(userId);
  }

  @Post('join')
  join(@CurrentUser() userId: string, @Body() dto: JoinDuoDto) {
    return this.duo.join(userId, dto.inviteCode);
  }

  @Delete()
  leave(@CurrentUser() userId: string) {
    return this.duo.leave(userId);
  }
}
