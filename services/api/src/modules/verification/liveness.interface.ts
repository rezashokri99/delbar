export interface LivenessCheckResult {
  approved: boolean;
  reason?: string;
}

/**
 * Swappable liveness/selfie-match provider (same pattern as OTP/billing/
 * storage/photo-moderation). `referencePhotoBuffers` are the user's
 * already-uploaded, face-verified profile photo(s) — the provider decides
 * whether the fresh selfies are the same person, not just "a face".
 */
export interface LivenessProvider {
  readonly name: string;
  check(
    selfieBuffers: Buffer[],
    referencePhotoBuffers: Buffer[],
  ): Promise<LivenessCheckResult>;
}
