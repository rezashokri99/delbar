export interface FaceDetectionResult {
  hasFace: boolean;
}

/**
 * Swappable face-detection provider — same pattern as OTP/billing/storage.
 * No computer-vision vendor is wired up yet (would need a provisioned
 * account for AWS Rekognition / Google Vision / Azure Face, none of which
 * we have credentials for in this environment). The dev stub always
 * reports a face so the upload flow isn't blocked locally; swap in a real
 * provider before launch. The business rule this backs — reject a primary
 * photo with no detected face — is unit-tested against a mock provider in
 * onboarding.service.spec.ts, independent of which real detector is used.
 */
export interface PhotoModerationProvider {
  readonly name: string;
  detectFace(buffer: Buffer): Promise<FaceDetectionResult>;
}
