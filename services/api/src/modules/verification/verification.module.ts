import { Module } from '@nestjs/common';
import { StubLivenessProvider } from './providers/stub-liveness.provider';

export const LIVENESS_PROVIDER = 'LIVENESS_PROVIDER';

@Module({
  providers: [{ provide: LIVENESS_PROVIDER, useClass: StubLivenessProvider }],
  exports: [LIVENESS_PROVIDER],
})
export class VerificationModule {}
