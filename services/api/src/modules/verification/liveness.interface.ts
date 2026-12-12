export interface LivenessCheckResult {
  approved: boolean;
  reason?: string;
}

/**
 * Swappable liveness/selfie-match provider (same pattern as OTP/billing/
 * storage/photo-moderation). No vendor is wired up (would need a
 * provisioned account for a liveness-check API). The dev stub
 * auto-approves after a short simulated delay so the full onboarding ->
 * review -> active flow can be exercised end to end; replace with a real
 * vendor call (and a real async review queue) before launch.
 */
export interface LivenessProvider {
  readonly name: string;
  check(selfieBuffers: Buffer[]): Promise<LivenessCheckResult>;
}
