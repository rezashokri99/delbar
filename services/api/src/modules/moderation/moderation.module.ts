import { Module } from '@nestjs/common';
import { StubFaceDetectionProvider } from './providers/stub-face-detection.provider';

export const PHOTO_MODERATION_PROVIDER = 'PHOTO_MODERATION_PROVIDER';

@Module({
  providers: [
    { provide: PHOTO_MODERATION_PROVIDER, useClass: StubFaceDetectionProvider },
  ],
  exports: [PHOTO_MODERATION_PROVIDER],
})
export class ModerationModule {}
