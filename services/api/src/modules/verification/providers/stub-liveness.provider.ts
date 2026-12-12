import { Injectable, Logger } from '@nestjs/common';
import { LivenessCheckResult, LivenessProvider } from '../liveness.interface';

@Injectable()
export class StubLivenessProvider implements LivenessProvider {
  readonly name = 'stub-liveness';
  private readonly logger = new Logger(StubLivenessProvider.name);

  async check(selfieBuffers: Buffer[]): Promise<LivenessCheckResult> {
    this.logger.warn(
      '[stub] no real liveness vendor configured — auto-approving',
    );
    if (selfieBuffers.length < 3) {
      return { approved: false, reason: 'expected 3 angles' };
    }
    return { approved: true };
  }
}
