import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { OnboardingService } from './onboarding.service';
import { PrismaService } from '../../prisma/prisma.service';
import { STORAGE_PROVIDER } from '../media/media.module';
import { PHOTO_MODERATION_PROVIDER } from '../moderation/moderation.module';
import { LIVENESS_PROVIDER } from '../verification/verification.module';

function buildPrismaMock() {
  return {
    profile: {
      findUnique: jest.fn(),
      upsert: jest.fn(),
    },
    photo: {
      count: jest.fn(),
      create: jest.fn(),
      findFirst: jest.fn(),
      delete: jest.fn(),
    },
    prompt: {
      deleteMany: jest.fn(),
      createMany: jest.fn(),
      findMany: jest.fn(),
    },
    onboardingProgress: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    user: {
      update: jest.fn(),
      findUnique: jest.fn(),
    },
    verificationAttempt: {
      create: jest.fn(),
      update: jest.fn(),
    },
  };
}

describe('OnboardingService', () => {
  let service: OnboardingService;
  let prisma: ReturnType<typeof buildPrismaMock>;
  let faceDetection: { detectFace: jest.Mock };
  let liveness: { name: string; check: jest.Mock };
  let storage: { save: jest.Mock; delete: jest.Mock };

  beforeEach(async () => {
    prisma = buildPrismaMock();
    faceDetection = { detectFace: jest.fn() };
    liveness = { name: 'stub-liveness', check: jest.fn() };
    storage = { save: jest.fn(), delete: jest.fn() };

    const moduleRef = await Test.createTestingModule({
      providers: [
        OnboardingService,
        { provide: PrismaService, useValue: prisma },
        { provide: STORAGE_PROVIDER, useValue: storage },
        { provide: PHOTO_MODERATION_PROVIDER, useValue: faceDetection },
        { provide: LIVENESS_PROVIDER, useValue: liveness },
      ],
    }).compile();

    service = moduleRef.get(OnboardingService);
  });

  describe('saveBirthday', () => {
    it('rejects a birthday that makes the user under 18', async () => {
      await expect(
        service.saveBirthday('user-1', {
          year: 1410,
          month: 1,
          day: 1,
          calendar: 'jalali',
        }),
      ).rejects.toThrow(BadRequestException);
      expect(prisma.profile.upsert).not.toHaveBeenCalled();
    });

    it('accepts a birthday that makes the user exactly 18', async () => {
      prisma.profile.upsert.mockResolvedValue({ id: 'profile-1' });
      prisma.onboardingProgress.findUnique.mockResolvedValue({
        completedSteps: [],
        currentStep: 'birthday',
      });
      const now = new Date();
      const year18YearsAgo = now.getUTCFullYear() - 18;
      await service.saveBirthday('user-1', {
        year: year18YearsAgo,
        month: now.getUTCMonth() + 1,
        day: now.getUTCDate(),
        calendar: 'gregorian',
      });
      expect(prisma.profile.upsert).toHaveBeenCalled();
    });
  });

  describe('uploadPhoto', () => {
    const mockFile = {
      buffer: Buffer.from('fake'),
      originalname: 'a.png',
      mimetype: 'image/png',
    } as any;

    it('rejects a primary (position 0) photo with no detected face', async () => {
      prisma.profile.findUnique.mockResolvedValue({ id: 'profile-1' });
      prisma.photo.count.mockResolvedValue(0);
      faceDetection.detectFace.mockResolvedValue({ hasFace: false });

      await expect(service.uploadPhoto('user-1', mockFile, 0)).rejects.toThrow(
        BadRequestException,
      );
      expect(storage.save).not.toHaveBeenCalled();
    });

    it('accepts a non-primary photo even with no detected face', async () => {
      prisma.profile.findUnique.mockResolvedValue({ id: 'profile-1' });
      prisma.photo.count.mockResolvedValueOnce(1).mockResolvedValueOnce(2);
      faceDetection.detectFace.mockResolvedValue({ hasFace: false });
      storage.save.mockResolvedValue({ url: '/uploads/x.png', key: 'x.png' });
      prisma.photo.create.mockResolvedValue({ id: 'photo-1' });
      prisma.onboardingProgress.findUnique.mockResolvedValue({
        completedSteps: [],
        currentStep: 'photos',
      });

      await service.uploadPhoto('user-1', mockFile, 1);
      expect(storage.save).toHaveBeenCalled();
    });

    it('rejects uploads past the 6-photo maximum', async () => {
      prisma.profile.findUnique.mockResolvedValue({ id: 'profile-1' });
      prisma.photo.count.mockResolvedValue(6);

      await expect(service.uploadPhoto('user-1', mockFile, 1)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('savePrompts', () => {
    it('rejects a prompt id that is not in the canonical bank', async () => {
      prisma.profile.findUnique.mockResolvedValue({ id: 'profile-1' });

      await expect(
        service.savePrompts('user-1', {
          prompts: [
            {
              category: 'about_me',
              promptId: 'not-a-real-id',
              answerText: 'x',
            },
          ],
        }),
      ).rejects.toThrow(BadRequestException);
      expect(prisma.prompt.deleteMany).not.toHaveBeenCalled();
    });
  });

  describe('submitVerification', () => {
    it('rejects anything other than exactly 3 selfie angles', async () => {
      const files = [
        { buffer: Buffer.from('a') },
        { buffer: Buffer.from('b') },
      ] as any;
      await expect(service.submitVerification('user-1', files)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('activates the user when the liveness provider approves', async () => {
      const files = [1, 2, 3].map(() => ({
        buffer: Buffer.from('a'),
        originalname: 'a.png',
        mimetype: 'image/png',
      })) as any;
      storage.save.mockResolvedValue({ url: '/uploads/x.png', key: 'x.png' });
      prisma.verificationAttempt.create.mockResolvedValue({ id: 'va-1' });
      prisma.onboardingProgress.findUnique.mockResolvedValue({
        completedSteps: [],
        currentStep: 'verification',
      });
      liveness.check.mockResolvedValue({ approved: true });

      const result = await service.submitVerification('user-1', files);

      expect(result.status).toBe('approved');
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { status: 'active' },
      });
    });

    it('leaves the user in pending_review when the liveness provider rejects', async () => {
      const files = [1, 2, 3].map(() => ({
        buffer: Buffer.from('a'),
        originalname: 'a.png',
        mimetype: 'image/png',
      })) as any;
      storage.save.mockResolvedValue({ url: '/uploads/x.png', key: 'x.png' });
      prisma.verificationAttempt.create.mockResolvedValue({ id: 'va-1' });
      prisma.onboardingProgress.findUnique.mockResolvedValue({
        completedSteps: [],
        currentStep: 'verification',
      });
      liveness.check.mockResolvedValue({
        approved: false,
        reason: 'face mismatch',
      });

      const result = await service.submitVerification('user-1', files);

      expect(result.status).toBe('rejected');
      expect(prisma.user.update).toHaveBeenCalledTimes(1); // only the pending_review transition, never active
    });
  });
});
