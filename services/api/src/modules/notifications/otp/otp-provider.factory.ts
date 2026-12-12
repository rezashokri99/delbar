import { Injectable } from '@nestjs/common';
import { resolveRegionFromPhone } from '@app/shared-types';
import { OtpProvider } from './otp.interface';
import { FirebasePhoneAuthProvider } from './providers/firebase-phone-auth.provider';
import { KavenegarProvider } from './providers/kavenegar.provider';

/**
 * Resolves the correct OTP vendor for a phone number by region. Region is
 * derived from the phone's country code at the point of sending — never
 * from request IP, since VPN use is near-universal among Iran-based users
 * and would make IP-based routing flap unpredictably.
 *
 * This is the only place that should ever branch on region for OTP
 * purposes; everything downstream talks to OtpService, which talks to
 * whatever this factory hands it.
 */
@Injectable()
export class OtpProviderFactory {
  constructor(
    private readonly firebasePhoneAuth: FirebasePhoneAuthProvider,
    private readonly kavenegar: KavenegarProvider,
  ) {}

  resolve(e164Phone: string): OtpProvider {
    const region = resolveRegionFromPhone(e164Phone);
    return region === 'ir' ? this.kavenegar : this.firebasePhoneAuth;
  }
}
