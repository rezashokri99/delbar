import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Profile } from '@prisma/client';
import {
  birthdayToGregorianDate,
  ageFromBirthDate,
  MIN_SIGNUP_AGE,
  findPromptStem,
  nextOnboardingStep,
  OnboardingStep,
} from '@app/shared-types';
import { PrismaService } from '../../prisma/prisma.service';
import { STORAGE_PROVIDER } from '../media/media.module';
import { StorageProvider } from '../media/storage.interface';
import { PHOTO_MODERATION_PROVIDER } from '../moderation/moderation.module';
import { PhotoModerationProvider } from '../moderation/photo-moderation.interface';
import { LivenessProvider } from '../verification/liveness.interface';
import { LIVENESS_PROVIDER } from '../verification/verification.module';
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
import { PromptsDto } from './dto/prompts.dto';
import { VoicePromptDto } from './dto/voice-prompt.dto';
import { LifestyleDto } from './dto/lifestyle.dto';
import { BioDto } from './dto/bio.dto';

const MAX_PHOTOS = 6;

@Injectable()
export class OnboardingService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(STORAGE_PROVIDER) private readonly storage: StorageProvider,
    @Inject(PHOTO_MODERATION_PROVIDER)
    private readonly faceDetection: PhotoModerationProvider,
    @Inject(LIVENESS_PROVIDER) private readonly liveness: LivenessProvider,
  ) {}

  // ---- progress -----------------------------------------------------

  async getProgress(userId: string) {
    const progress = await this.prisma.onboardingProgress.findUnique({
      where: { userId },
    });
    if (!progress) throw new NotFoundException('Onboarding progress not found');
    return progress;
  }

  private async markStepComplete(userId: string, step: OnboardingStep) {
    const progress = await this.prisma.onboardingProgress.findUnique({
      where: { userId },
    });
    if (!progress) return;
    const completedSteps = Array.from(
      new Set([...progress.completedSteps, step]),
    );
    const next = nextOnboardingStep(step);
    await this.prisma.onboardingProgress.update({
      where: { userId },
      data: { completedSteps, currentStep: next ?? step },
    });
  }

  private async upsertProfile(userId: string, data: Record<string, unknown>) {
    return this.prisma.profile.upsert({
      where: { userId },
      create: { userId, ...data } as never,
      update: data as never,
    });
  }

  // ---- steps ----------------------------------------------------------

  async saveName(userId: string, dto: NameDto) {
    const profile = await this.upsertProfile(userId, {
      firstName: dto.firstName,
      lastName: dto.lastName,
    });
    await this.markStepComplete(userId, 'name');
    return profile;
  }

  async saveBirthday(userId: string, dto: BirthdayDto) {
    const birthDate = birthdayToGregorianDate(dto);
    const age = ageFromBirthDate(birthDate);
    if (age < MIN_SIGNUP_AGE) {
      throw new BadRequestException(
        `You must be at least ${MIN_SIGNUP_AGE} to use Delbar`,
      );
    }
    const profile = await this.upsertProfile(userId, { birthDate });
    await this.markStepComplete(userId, 'birthday');
    return { ...profile, age };
  }

  async acknowledgeNotifications(userId: string, pushOptIn: boolean) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { pushOptIn },
    });
    await this.markStepComplete(userId, 'notifications');
    return { pushOptIn };
  }

  async searchLocations(query: string) {
    if (!query || query.trim().length < 2) return [];

    const url = new URL('https://nominatim.openstreetmap.org/search');
    url.searchParams.set('q', query.trim());
    url.searchParams.set('format', 'jsonv2');
    url.searchParams.set('addressdetails', '1');
    url.searchParams.set('limit', '8');
    url.searchParams.set('accept-language', 'fa,en');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': 'Delbar-App/1.0 (dating app location search)' },
        signal: controller.signal,
      });
      if (!response.ok) return [];
      const results = (await response.json()) as Array<{
        lat: string;
        lon: string;
        display_name: string;
        address?: Record<string, string>;
      }>;
      return results.map((r) => ({
        label: r.display_name,
        city:
          r.address?.city ??
          r.address?.town ??
          r.address?.village ??
          r.address?.state ??
          r.display_name.split(',')[0],
        latitude: parseFloat(r.lat),
        longitude: parseFloat(r.lon),
      }));
    } catch {
      return [];
    } finally {
      clearTimeout(timeout);
    }
  }

  async saveLocation(userId: string, dto: LocationDto) {
    const profile = await this.upsertProfile(userId, {
      city: dto.city,
      neighborhood: dto.neighborhood,
      latitude: dto.latitude,
      longitude: dto.longitude,
    });
    await this.markStepComplete(userId, 'location');
    return profile;
  }

  async saveGender(userId: string, dto: GenderDto) {
    const profile = await this.upsertProfile(userId, {
      gender: dto.gender,
      seekingGender: dto.seekingGender,
    });
    await this.markStepComplete(userId, 'gender');
    return profile;
  }

  async saveHeight(userId: string, dto: HeightDto) {
    const profile = await this.upsertProfile(userId, {
      heightCm: dto.heightCm,
    });
    await this.markStepComplete(userId, 'height');
    return profile;
  }

  async saveGoals(userId: string, dto: GoalsDto) {
    const profile = await this.upsertProfile(userId, {
      relationshipGoal: dto.relationshipGoal,
      relationshipGoalNote: dto.note,
      relationshipGoalVisible: dto.visible,
    });
    await this.markStepComplete(userId, 'goals');
    return profile;
  }

  async savePartnerValues(userId: string, dto: PartnerValuesDto) {
    const profile = await this.upsertProfile(userId, {
      partnerValues: dto.values,
    });
    await this.markStepComplete(userId, 'partner-values');
    return profile;
  }

  async saveEducation(userId: string, dto: EducationDto) {
    const profile = await this.upsertProfile(userId, {
      universityName: dto.universityName,
      universityVisible: dto.universityVisible,
      degreeLevel: dto.degreeLevel,
      degreeLevelVisible: dto.degreeLevelVisible,
    });
    await this.markStepComplete(userId, 'education');
    return profile;
  }

  async saveJob(userId: string, dto: JobDto) {
    const profile = await this.upsertProfile(userId, {
      workplace: dto.workplace,
      workplaceVisible: dto.workplaceVisible,
      jobTitle: dto.jobTitle,
      jobTitleVisible: dto.jobTitleVisible,
    });
    await this.markStepComplete(userId, 'job');
    return profile;
  }

  async saveInterests(userId: string, dto: InterestsDto) {
    const profile = await this.upsertProfile(userId, {
      interests: dto.interests,
    });
    await this.markStepComplete(userId, 'interests');
    return profile;
  }

  // ---- post-onboarding profile editing -----------------------------------
  // These aren't onboarding "steps" (no markStepComplete) — they're edits a
  // user makes any time afterward from the profile editor.

  async saveLifestyle(userId: string, dto: LifestyleDto) {
    return this.upsertProfile(userId, {
      ...(dto.smoking !== undefined ? { smoking: dto.smoking } : {}),
      ...(dto.wantsKids !== undefined ? { wantsKids: dto.wantsKids } : {}),
      ...(dto.languages !== undefined ? { languages: dto.languages } : {}),
    });
  }

  async saveBio(userId: string, dto: BioDto) {
    return this.upsertProfile(userId, { bio: dto.bio });
  }

  async reorderPhotos(userId: string, orderedPhotoIds: string[]) {
    const profile = await this.prisma.profile.findUnique({ where: { userId } });
    if (!profile) throw new BadRequestException('Complete earlier onboarding steps first');

    const owned = await this.prisma.photo.findMany({ where: { profileId: profile.id } });
    const ownedIds = new Set(owned.map((p) => p.id));
    if (orderedPhotoIds.length !== owned.length || !orderedPhotoIds.every((id) => ownedIds.has(id))) {
      throw new BadRequestException('orderedPhotoIds must contain exactly this profile\'s photo ids');
    }

    await this.prisma.$transaction(
      orderedPhotoIds.map((id, position) =>
        this.prisma.photo.update({ where: { id }, data: { position, isPrimary: position === 0 } }),
      ),
    );
    return this.prisma.photo.findMany({ where: { profileId: profile.id }, orderBy: { position: 'asc' } });
  }

  // ---- photos -----------------------------------------------------------

  async uploadPhoto(
    userId: string,
    file: Express.Multer.File,
    position: number,
  ) {
    const profile = await this.prisma.profile.findUnique({ where: { userId } });
    if (!profile)
      throw new BadRequestException('Complete earlier onboarding steps first');

    const existingCount = await this.prisma.photo.count({
      where: { profileId: profile.id },
    });
    if (existingCount >= MAX_PHOTOS) {
      throw new BadRequestException(`Maximum ${MAX_PHOTOS} photos allowed`);
    }

    const { hasFace } = await this.faceDetection.detectFace(file.buffer);
    if (position === 0 && !hasFace) {
      throw new BadRequestException(
        'This photo has no detected face and cannot be used as your primary photo',
      );
    }

    const stored = await this.storage.save(
      file.buffer,
      file.originalname,
      file.mimetype,
    );
    const photo = await this.prisma.photo.create({
      data: {
        profileId: profile.id,
        url: stored.url,
        position,
        isPrimary: position === 0,
        hasFaceDetected: hasFace,
        moderationStatus: hasFace ? 'approved' : 'pending',
      },
    });

    const count = await this.prisma.photo.count({
      where: { profileId: profile.id },
    });
    if (count >= 1) await this.markStepComplete(userId, 'photos');

    return photo;
  }

  async deletePhoto(userId: string, photoId: string) {
    const profile = await this.prisma.profile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Profile not found');
    const photo = await this.prisma.photo.findFirst({
      where: { id: photoId, profileId: profile.id },
    });
    if (!photo) throw new NotFoundException('Photo not found');
    await this.prisma.photo.delete({ where: { id: photoId } });
  }

  // ---- prompts ------------------------------------------------------------

  async savePrompts(userId: string, dto: PromptsDto) {
    const profile = await this.prisma.profile.findUnique({ where: { userId } });
    if (!profile)
      throw new BadRequestException('Complete earlier onboarding steps first');

    for (const answer of dto.prompts) {
      const stem = findPromptStem(answer.promptId);
      if (!stem) {
        throw new BadRequestException(`Unknown prompt id: ${answer.promptId}`);
      }
    }

    await this.prisma.prompt.deleteMany({ where: { profileId: profile.id } });
    await this.prisma.prompt.createMany({
      data: dto.prompts.map((p, position) => ({
        profileId: profile.id,
        category: p.category,
        promptText: findPromptStem(p.promptId)!.fa,
        answerText: p.answerText,
        position,
      })),
    });

    await this.markStepComplete(userId, 'prompts');
    return this.prisma.prompt.findMany({
      where: { profileId: profile.id },
      orderBy: { position: 'asc' },
    });
  }

  async saveVoicePrompt(
    userId: string,
    dto: VoicePromptDto,
    file: Express.Multer.File,
  ) {
    const profile = await this.prisma.profile.findUnique({ where: { userId } });
    if (!profile)
      throw new BadRequestException('Complete earlier onboarding steps first');

    const stem = findPromptStem(dto.promptId);
    if (!stem)
      throw new BadRequestException(`Unknown prompt id: ${dto.promptId}`);

    const stored = await this.storage.save(
      file.buffer,
      file.originalname,
      file.mimetype,
    );
    const voicePrompt = await this.prisma.voicePrompt.upsert({
      where: { profileId: profile.id },
      create: {
        profileId: profile.id,
        promptText: stem.fa,
        audioUrl: stored.url,
        durationSeconds: dto.durationSeconds,
        visibility: dto.visibility,
      },
      update: {
        promptText: stem.fa,
        audioUrl: stored.url,
        durationSeconds: dto.durationSeconds,
        visibility: dto.visibility,
      },
    });

    await this.markStepComplete(userId, 'voice-prompt');
    return voicePrompt;
  }

  async skipVoicePrompt(userId: string) {
    await this.markStepComplete(userId, 'voice-prompt');
  }

  // ---- verification -------------------------------------------------------

  async submitVerification(userId: string, selfies: Express.Multer.File[]) {
    if (selfies.length !== 3) {
      throw new BadRequestException('Expected exactly 3 selfie angles');
    }

    const storedUrls = await Promise.all(
      selfies.map((s) =>
        this.storage.save(s.buffer, s.originalname, s.mimetype),
      ),
    );

    const attempt = await this.prisma.verificationAttempt.create({
      data: {
        userId,
        provider: this.liveness.name,
        selfieUrls: storedUrls.map((s) => s.url),
        status: 'pending',
      },
    });

    await this.prisma.user.update({
      where: { id: userId },
      data: { status: 'pending_review' },
    });
    await this.markStepComplete(userId, 'verification');

    const profile = await this.prisma.profile.findUnique({ where: { userId } });
    const referencePhotos = profile
      ? await this.prisma.photo.findMany({
          where: { profileId: profile.id, isPrimary: true, hasFaceDetected: true },
        })
      : [];
    const referenceBuffers = await Promise.all(
      referencePhotos.map((p) => this.storage.read(p.url)),
    );

    const result = await this.liveness.check(
      selfies.map((s) => s.buffer),
      referenceBuffers,
    );
    const finalStatus = result.approved ? 'approved' : 'rejected';

    await this.prisma.verificationAttempt.update({
      where: { id: attempt.id },
      data: { status: finalStatus, reviewedAt: new Date() },
    });

    if (result.approved) {
      await this.prisma.user.update({
        where: { id: userId },
        data: { status: 'active' },
      });
      await this.markStepComplete(userId, 'review');
    }

    return { status: finalStatus };
  }

  async getVerificationStatus(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    const latestAttempt = await this.prisma.verificationAttempt.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return { userStatus: user.status, attemptStatus: latestAttempt?.status ?? null };
  }

  async getFullProfile(userId: string) {
    const profile = await this.prisma.profile.findUnique({
      where: { userId },
      include: {
        photos: { orderBy: { position: 'asc' } },
        prompts: true,
        voicePrompt: true,
      },
    });
    if (!profile) return null;
    return { ...profile, completionPercent: this.computeCompletionPercent(profile) };
  }

  private computeCompletionPercent(
    profile: Profile & { photos: unknown[]; prompts: unknown[]; voicePrompt: unknown },
  ): number {
    const checks: boolean[] = [
      !!profile.firstName,
      !!profile.birthDate,
      !!profile.gender,
      !!profile.city,
      !!profile.heightCm,
      !!profile.relationshipGoal,
      profile.partnerValues.length >= 3,
      !!(profile.universityName || profile.degreeLevel),
      !!(profile.workplace || profile.jobTitle),
      profile.interests.length >= 5,
      profile.photos.length >= 6,
      profile.prompts.length >= 1,
      !!profile.voicePrompt,
      !!profile.bio,
      !!profile.smoking,
      !!profile.wantsKids,
      profile.languages.length >= 1,
    ];
    const done = checks.filter(Boolean).length;
    return Math.round((done / checks.length) * 100);
  }
}
