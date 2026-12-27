import { Module } from '@nestjs/common';
import { FaceMatchLivenessProvider } from './providers/face-match-liveness.provider';

export const LIVENESS_PROVIDER = 'LIVENESS_PROVIDER';

@Module({
  providers: [{ provide: LIVENESS_PROVIDER, useClass: FaceMatchLivenessProvider }],
  exports: [LIVENESS_PROVIDER],
})
export class VerificationModule {}
