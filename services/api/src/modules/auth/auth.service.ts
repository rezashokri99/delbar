import {
  BadRequestException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { resolveRegionFromPhone } from '@app/shared-types';
import { PrismaService } from '../../prisma/prisma.service';
import { OtpService } from '../notifications/otp/otp.service';
import { OtpCodeStore } from './otp-code.store';
import { TelegramAuthDto } from './dto/telegram-auth.dto';
import { verifyTelegramAuth } from './telegram-verify.util';

export interface AuthResult {
  accessToken: string;
  isNewUser: boolean;
  userId: string;
}

const ONBOARDING_FIRST_STEP = 'name';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly otpService: OtpService,
    private readonly otpCodeStore: OtpCodeStore,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async sendOtp(phone: string): Promise<{ sent: boolean; devCode?: string }> {
    const code = this.otpCodeStore.generateCode();
    await this.otpCodeStore.save(phone, code);
    const result = await this.otpService.send(phone, code);
    // devCode is only ever set by a provider that has no real vendor
    // configured (see OtpSendResult) — never present once a real SMS
    // account is wired up, so this is safe to forward as-is.
    return { sent: result.success, devCode: result.devCode };
  }

  async verifyOtp(phone: string, code: string): Promise<AuthResult> {
    const valid = await this.otpCodeStore.verify(phone, code);
    if (!valid) {
      throw new BadRequestException('Invalid or expired code');
    }

    let user = await this.prisma.user.findUnique({ where: { phone } });
    const isNewUser = !user;

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          phone,
          region: resolveRegionFromPhone(phone),
        },
      });
      await this.prisma.onboardingProgress.create({
        data: {
          userId: user.id,
          currentStep: ONBOARDING_FIRST_STEP,
          completedSteps: [],
        },
      });
    } else {
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      });
    }

    return this.issueToken(user.id, isNewUser);
  }

  async loginWithTelegram(payload: TelegramAuthDto): Promise<AuthResult> {
    const botToken = this.config.get<string>('TELEGRAM_BOT_TOKEN');
    if (!botToken) {
      // Dev-mode fallback: no bot configured yet. Real deployments must set
      // TELEGRAM_BOT_TOKEN — never skip verification when one is present.
      this.logger.warn(
        'TELEGRAM_BOT_TOKEN not set — skipping signature check (dev only)',
      );
    } else if (!verifyTelegramAuth(payload, botToken)) {
      throw new UnauthorizedException(
        'Invalid Telegram authentication payload',
      );
    }

    const telegramId = String(payload.id);
    let user = await this.prisma.user.findUnique({ where: { telegramId } });
    const isNewUser = !user;

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          telegramId,
          // Region is unknown without a phone number. Telegram is common
          // both inside and outside Iran, so we can't infer it from the
          // login method alone — default to diaspora provisionally and
          // backfill if/when the user ever adds a phone number.
          region: 'diaspora',
        },
      });
      await this.prisma.onboardingProgress.create({
        data: {
          userId: user.id,
          currentStep: ONBOARDING_FIRST_STEP,
          completedSteps: [],
        },
      });
    } else {
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      });
    }

    return this.issueToken(user.id, isNewUser);
  }

  private issueToken(userId: string, isNewUser: boolean): AuthResult {
    const accessToken = this.jwtService.sign({ sub: userId });
    return { accessToken, isNewUser, userId };
  }
}
