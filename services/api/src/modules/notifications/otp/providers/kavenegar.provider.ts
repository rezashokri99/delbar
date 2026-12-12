import { Injectable, Logger } from '@nestjs/common';
import { OtpProvider, OtpSendResult, OtpVerifyResult } from '../otp.interface';

/**
 * OTP provider for +98 (Iran) phone numbers. Twilio/Firebase delivery to
 * Iranian carriers (MCI/Irancell/Rightel) is unreliable, so Iran-region
 * users are routed here instead of FirebasePhoneAuthProvider — see
 * otp-provider.factory.ts. Delivery rate/latency must be validated against
 * real carrier conditions before launch (Phase 7), not just the sandbox.
 *
 * Stub for Phase 0 scaffolding: logs instead of calling the Kavenegar REST
 * API. Wire up the real HTTP call (with API key from config) in Phase 1.
 */
@Injectable()
export class KavenegarProvider implements OtpProvider {
  readonly name = 'kavenegar';
  private readonly logger = new Logger(KavenegarProvider.name);

  async send(e164Phone: string, code: string): Promise<OtpSendResult> {
    this.logger.log(`[stub] sending OTP ${code} to ${e164Phone} via Kavenegar`);
    return { success: true, providerRef: `stub-${Date.now()}` };
  }

  async verify(e164Phone: string, _code: string): Promise<OtpVerifyResult> {
    this.logger.log(`[stub] verifying OTP for ${e164Phone}`);
    return { valid: true };
  }
}
