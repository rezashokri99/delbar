import { Injectable, Logger } from '@nestjs/common';
import {
  FaceDetectionResult,
  PhotoModerationProvider,
} from '../photo-moderation.interface';

@Injectable()
export class StubFaceDetectionProvider implements PhotoModerationProvider {
  readonly name = 'stub-face-detection';
  private readonly logger = new Logger(StubFaceDetectionProvider.name);

  async detectFace(_buffer: Buffer): Promise<FaceDetectionResult> {
    this.logger.warn(
      '[stub] no real face-detection vendor configured — reporting hasFace: true',
    );
    return { hasFace: true };
  }
}
