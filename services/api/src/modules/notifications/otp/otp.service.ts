import { Injectable } from '@nestjs/common';
import { OtpProviderFactory } from './otp-provider.factory';
import { OtpSendResult } from './otp.interface';

/**
 * The only entry point the rest of the app (auth module, etc.) should use
 * for OTP. Never import a provider or the factory directly from outside
 * this module. Code verification is always local (OtpCodeStore, via
 * AuthService) — never a round-trip back to the vendor.
 */
@Injectable()
export class OtpService {
  constructor(private readonly providerFactory: OtpProviderFactory) {}

  async send(e164Phone: string, code: string): Promise<OtpSendResult> {
    const provider = this.providerFactory.resolve(e164Phone);
    return provider.send(e164Phone, code);
  }
}
