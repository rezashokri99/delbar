import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { KavenegarClient, KavenegarError } from '../../../../lib/kavenegar-client';
import { OtpProvider, OtpSendResult } from '../otp.interface';

/**
 * OTP provider for +98 (Iran) phone numbers, via Kavenegar's verify/lookup
 * API — the same vendor and client pattern (lib/kavenegar-client.ts) this
 * user already runs in production in their garajivo project. Twilio/
 * Firebase delivery to Iranian carriers (MCI/Irancell/Rightel) is
 * unreliable, which is why Iran-region users are routed here instead of
 * FirebasePhoneAuthProvider — see otp-provider.factory.ts.
 *
 * Needs a `template` pre-approved in the Kavenegar panel (verify/lookup is
 * template-based, not free text) — set KAVENEGAR_OTP_TEMPLATE to its name.
 * With no KAVENEGAR_API_KEY configured, falls back to logging the code to
 * the console (dev-only), matching the ConsoleOtpSender pattern from
 * garajivo — never silently pretends to send in production.
 */
@Injectable()
export class KavenegarProvider implements OtpProvider {
  readonly name = 'kavenegar';
  private readonly logger = new Logger(KavenegarProvider.name);
  private readonly client: KavenegarClient | null;
  private readonly template: string;

  constructor(private readonly config: ConfigService) {
    const apiKey = this.config.get<string>('KAVENEGAR_API_KEY');
    this.template = this.config.get<string>('KAVENEGAR_OTP_TEMPLATE', 'verify');
    this.client = apiKey ? new KavenegarClient({ apiKey }) : null;
  }

  async send(e164Phone: string, code: string): Promise<OtpSendResult> {
    const receptor = e164Phone.replace(/^\+98/, '0');

    if (!this.client) {
      // Dev-only fallback — never reached in production once KAVENEGAR_API_KEY is set.
      this.logger.warn(`[dev-mode] no KAVENEGAR_API_KEY configured — printing code instead of sending`);
      console.log(`\n[KavenegarProvider dev-mode] ${receptor} -> ${code}\n`);
      return { success: true, providerRef: 'dev-console', devCode: code };
    }

    try {
      await this.client.verifyLookup(receptor, code, this.template);
      return { success: true };
    } catch (err) {
      if (err instanceof KavenegarError) {
        this.logger.error(`Kavenegar send failed: ${err.kind}${err.code ? ` (${err.code})` : ''}`);
      } else {
        this.logger.error('Kavenegar send failed: unknown error');
      }
      return { success: false };
    }
  }
}
