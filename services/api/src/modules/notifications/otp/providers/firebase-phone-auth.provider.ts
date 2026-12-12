import { Injectable, Logger } from '@nestjs/common';
import { OtpProvider, OtpSendResult, OtpVerifyResult } from '../otp.interface';

/**
 * Default OTP provider for diaspora (non-Iran) phone numbers. Delivery to
 * Iranian carriers via Firebase/Twilio is unreliable, which is exactly why
 * Iran-region numbers are routed to KavenegarOtpProvider instead — see
 * otp-provider.factory.ts.
 *
 * Stub for Phase 0 scaffolding: logs instead of calling the vendor SDK.
 * Wire up real Firebase Admin / Twilio Verify calls in Phase 1.
 */
@Injectable()
export class FirebasePhoneAuthProvider implements OtpProvider {
  readonly name = 'firebase-phone-auth';
  private readonly logger = new Logger(FirebasePhoneAuthProvider.name);

  async send(e164Phone: string, code: string): Promise<OtpSendResult> {
    this.logger.log(
      `[stub] sending OTP ${code} to ${e164Phone} via Firebase/Twilio`,
    );
    return { success: true, providerRef: `stub-${Date.now()}` };
  }

  async verify(e164Phone: string, _code: string): Promise<OtpVerifyResult> {
    this.logger.log(`[stub] verifying OTP for ${e164Phone}`);
    return { valid: true };
  }
}
