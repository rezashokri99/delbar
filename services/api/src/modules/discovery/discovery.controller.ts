import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { DiscoveryMode } from '@app/shared-types';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { DiscoveryService } from './discovery.service';
import { SwipeDto } from './dto/swipe.dto';
import { UpdateFiltersDto } from './dto/update-filters.dto';
import { ReportDto } from './dto/report.dto';
import { BlockDto } from './dto/block.dto';
import { SaveAnthemDto } from './dto/save-anthem.dto';
import { SendRoseDto } from './dto/send-rose.dto';

@UseGuards(JwtAuthGuard)
@Controller('discovery')
export class DiscoveryController {
  constructor(private readonly discovery: DiscoveryService) {}

  @Get('feed')
  getFeed(@CurrentUser() userId: string, @Query('mode') mode: DiscoveryMode = 'for_you') {
    return this.discovery.getFeed(userId, mode);
  }

  @Post('swipe')
  swipe(@CurrentUser() userId: string, @Body() dto: SwipeDto) {
    return this.discovery.swipe(userId, dto);
  }

  @Post('swipe/rewind')
  rewind(@CurrentUser() userId: string) {
    return this.discovery.rewindLastSwipe(userId);
  }

  @Get('profile/:targetUserId')
  getProfile(@CurrentUser() userId: string, @Param('targetUserId') targetUserId: string) {
    return this.discovery.getCardForUser(userId, targetUserId);
  }

  @Get('likes')
  getLikes(@CurrentUser() userId: string) {
    return this.discovery.getLikesReceived(userId);
  }

  @Get('standouts')
  getStandouts(@CurrentUser() userId: string) {
    return this.discovery.getStandouts(userId);
  }

  @Get('roses/balance')
  getRoseBalance(@CurrentUser() userId: string) {
    return this.discovery.getRoseBalance(userId);
  }

  @Post('roses/send')
  sendRose(@CurrentUser() userId: string, @Body() dto: SendRoseDto) {
    return this.discovery.sendRose(userId, dto.targetUserId);
  }

  @Get('filters')
  getFilters(@CurrentUser() userId: string) {
    return this.discovery.getFilters(userId);
  }

  @Put('filters')
  updateFilters(@CurrentUser() userId: string, @Body() dto: UpdateFiltersDto) {
    return this.discovery.updateFilters(userId, dto);
  }

  @Post('block')
  block(@CurrentUser() userId: string, @Body() dto: BlockDto) {
    return this.discovery.block(userId, dto.targetUserId);
  }

  @Post('report')
  report(@CurrentUser() userId: string, @Body() dto: ReportDto) {
    return this.discovery.report(userId, dto);
  }

  @Get('astrology/:targetUserId')
  getCompatibility(@CurrentUser() userId: string, @Param('targetUserId') targetUserId: string) {
    return this.discovery.getCompatibility(userId, targetUserId);
  }

  @Get('music/search')
  searchMusic(@Query('q') q: string) {
    return this.discovery.searchMusic(q);
  }

  @Put('music/anthem')
  saveAnthem(@CurrentUser() userId: string, @Body() dto: SaveAnthemDto) {
    return this.discovery.saveAnthem(userId, dto.trackId);
  }

  @Delete('music/anthem')
  removeAnthem(@CurrentUser() userId: string) {
    return this.discovery.removeAnthem(userId);
  }
}
