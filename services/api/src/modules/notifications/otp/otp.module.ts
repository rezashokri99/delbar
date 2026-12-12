import { Module } from '@nestjs/common';
import { OtpService } from './otp.service';
import { OtpProviderFactory } from './otp-provider.factory';
import { FirebasePhoneAuthProvider } from './providers/firebase-phone-auth.provider';
import { KavenegarProvider } from './providers/kavenegar.provider';
import { SmsIrProvider } from './providers/sms-ir.provider';

@Module({
  providers: [
    OtpService,
    OtpProviderFactory,
    FirebasePhoneAuthProvider,
    KavenegarProvider,
    SmsIrProvider,
  ],
  exports: [OtpService],
})
export class OtpModule {}
