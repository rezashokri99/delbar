import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { OnboardingService } from './onboarding.service';
import { NameDto } from './dto/name.dto';
import { BirthdayDto } from './dto/birthday.dto';
import { LocationDto } from './dto/location.dto';
import { GenderDto } from './dto/gender.dto';
import { HeightDto } from './dto/height.dto';
import { GoalsDto } from './dto/goals.dto';
import { PartnerValuesDto } from './dto/partner-values.dto';
import { EducationDto } from './dto/education.dto';
import { JobDto } from './dto/job.dto';
import { InterestsDto } from './dto/interests.dto';
import { LifestyleDto } from './dto/lifestyle.dto';
import { BioDto } from './dto/bio.dto';
import { PromptsDto } from './dto/prompts.dto';
import { VoicePromptDto } from './dto/voice-prompt.dto';

@UseGuards(JwtAuthGuard)
@Controller('onboarding')
export class OnboardingController {
  constructor(private readonly onboarding: OnboardingService) {}

  @Get('progress')
  getProgress(@CurrentUser() userId: string) {
    return this.onboarding.getProgress(userId);
  }

  @Get('profile')
  getProfile(@CurrentUser() userId: string) {
    return this.onboarding.getFullProfile(userId);
  }

  @Put('name')
  saveName(@CurrentUser() userId: string, @Body() dto: NameDto) {
    return this.onboarding.saveName(userId, dto);
  }

  @Put('birthday')
  saveBirthday(@CurrentUser() userId: string, @Body() dto: BirthdayDto) {
    return this.onboarding.saveBirthday(userId, dto);
  }

  @Put('notifications')
  acknowledgeNotifications(
    @CurrentUser() userId: string,
    @Body('pushOptIn') pushOptIn: boolean,
  ) {
    return this.onboarding.acknowledgeNotifications(userId, pushOptIn);
  }

  @Get('location/search')
  searchLocations(@Query('q') query: string) {
    return this.onboarding.searchLocations(query);
  }

  @Put('location')
  saveLocation(@CurrentUser() userId: string, @Body() dto: LocationDto) {
    return this.onboarding.saveLocation(userId, dto);
  }

  @Put('gender')
  saveGender(@CurrentUser() userId: string, @Body() dto: GenderDto) {
    return this.onboarding.saveGender(userId, dto);
  }

  @Put('height')
  saveHeight(@CurrentUser() userId: string, @Body() dto: HeightDto) {
    return this.onboarding.saveHeight(userId, dto);
  }

  @Put('goals')
  saveGoals(@CurrentUser() userId: string, @Body() dto: GoalsDto) {
    return this.onboarding.saveGoals(userId, dto);
  }

  @Put('partner-values')
  savePartnerValues(
    @CurrentUser() userId: string,
    @Body() dto: PartnerValuesDto,
  ) {
    return this.onboarding.savePartnerValues(userId, dto);
  }

  @Put('education')
  saveEducation(@CurrentUser() userId: string, @Body() dto: EducationDto) {
    return this.onboarding.saveEducation(userId, dto);
  }

  @Put('job')
  saveJob(@CurrentUser() userId: string, @Body() dto: JobDto) {
    return this.onboarding.saveJob(userId, dto);
  }

  @Put('interests')
  saveInterests(@CurrentUser() userId: string, @Body() dto: InterestsDto) {
    return this.onboarding.saveInterests(userId, dto);
  }

  @Put('lifestyle')
  saveLifestyle(@CurrentUser() userId: string, @Body() dto: LifestyleDto) {
    return this.onboarding.saveLifestyle(userId, dto);
  }

  @Put('bio')
  saveBio(@CurrentUser() userId: string, @Body() dto: BioDto) {
    return this.onboarding.saveBio(userId, dto);
  }

  @Put('photos/order')
  reorderPhotos(@CurrentUser() userId: string, @Body('orderedPhotoIds') orderedPhotoIds: string[]) {
    return this.onboarding.reorderPhotos(userId, orderedPhotoIds);
  }

  @Post('photos')
  @UseInterceptors(FileInterceptor('photo'))
  uploadPhoto(
    @CurrentUser() userId: string,
    @UploadedFile() file: Express.Multer.File,
    @Query('position') position: string,
  ) {
    return this.onboarding.uploadPhoto(userId, file, Number(position ?? 0));
  }

  @Delete('photos/:id')
  deletePhoto(@CurrentUser() userId: string, @Param('id') id: string) {
    return this.onboarding.deletePhoto(userId, id);
  }

  @Put('prompts')
  savePrompts(@CurrentUser() userId: string, @Body() dto: PromptsDto) {
    return this.onboarding.savePrompts(userId, dto);
  }

  @Post('voice-prompt')
  @UseInterceptors(FileInterceptor('audio'))
  saveVoicePrompt(
    @CurrentUser() userId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: VoicePromptDto,
  ) {
    return this.onboarding.saveVoicePrompt(userId, dto, file);
  }

  @Post('voice-prompt/skip')
  skipVoicePrompt(@CurrentUser() userId: string) {
    return this.onboarding.skipVoicePrompt(userId);
  }

  @Post('verification/selfies')
  @UseInterceptors(FilesInterceptor('selfies', 3))
  submitVerification(
    @CurrentUser() userId: string,
    @UploadedFiles() selfies: Express.Multer.File[],
  ) {
    return this.onboarding.submitVerification(userId, selfies);
  }

  @Get('verification/status')
  getVerificationStatus(@CurrentUser() userId: string) {
    return this.onboarding.getVerificationStatus(userId);
  }
}
