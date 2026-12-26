import { Body, Controller, Post } from '@nestjs/common';
import { AuthService, AuthResult } from './auth.service';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { TelegramAuthDto } from './dto/telegram-auth.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('otp/send')
  sendOtp(@Body() dto: SendOtpDto): Promise<{ sent: boolean; devCode?: string }> {
    return this.authService.sendOtp(dto.phone);
  }

  @Post('otp/verify')
  verifyOtp(@Body() dto: VerifyOtpDto): Promise<AuthResult> {
    return this.authService.verifyOtp(dto.phone, dto.code);
  }

  @Post('telegram')
  loginWithTelegram(@Body() dto: TelegramAuthDto): Promise<AuthResult> {
    return this.authService.loginWithTelegram(dto);
  }
}
