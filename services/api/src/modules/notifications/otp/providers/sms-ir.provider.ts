import { Injectable, Logger } from '@nestjs/common';
import { OtpProvider, OtpSendResult, OtpVerifyResult } from '../otp.interface';

/**
 * Fallback Iran OTP provider, used if KavenegarProvider has a delivery
 * failure for a given carrier (real Iranian carrier delivery rates vary
 * enough that teams typically keep a second local gateway on standby).
 * Not wired into the default factory mapping yet — enable per
 * region-config once Kavenegar delivery data from Phase 7 testing
 * justifies a fallback route.
 *
 * Stub for Phase 0 scaffolding: logs instead of calling the SMS.ir REST API.
 */
@Injectable()
export class SmsIrProvider implements OtpProvider {
  readonly name = 'sms-ir';
  private readonly logger = new Logger(SmsIrProvider.name);

  async send(e164Phone: string, code: string): Promise<OtpSendResult> {
    this.logger.log(`[stub] sending OTP ${code} to ${e164Phone} via SMS.ir`);
    return { success: true, providerRef: `stub-${Date.now()}` };
  }

  async verify(e164Phone: string, _code: string): Promise<OtpVerifyResult> {
    this.logger.log(`[stub] verifying OTP for ${e164Phone}`);
    return { valid: true };
  }
}
