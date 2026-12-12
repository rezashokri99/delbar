import { Inject, Injectable } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_CLIENT } from '../../redis/redis.module';

const CODE_TTL_SECONDS = 2 * 60; // matches the 2-minute resend window shown in the competitor's OTP screen
const MAX_ATTEMPTS = 5;

function codeKey(phone: string) {
  return `otp:code:${phone}`;
}
function attemptsKey(phone: string) {
  return `otp:attempts:${phone}`;
}

/**
 * Stores the pending OTP code for a phone number in Redis with a TTL, and
 * rate-limits verify attempts per code. Kept separate from OtpService (the
 * vendor-sending concern) — this is purely "is the code the user typed the
 * one we sent," independent of which vendor delivered it.
 */
@Injectable()
export class OtpCodeStore {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  generateCode(): string {
    return String(Math.floor(100000 + Math.random() * 900000));
  }

  async save(phone: string, code: string): Promise<void> {
    await this.redis
      .multi()
      .set(codeKey(phone), code, 'EX', CODE_TTL_SECONDS)
      .del(attemptsKey(phone))
      .exec();
  }

  async verify(phone: string, code: string): Promise<boolean> {
    const attempts = await this.redis.incr(attemptsKey(phone));
    if (attempts === 1) {
      await this.redis.expire(attemptsKey(phone), CODE_TTL_SECONDS);
    }
    if (attempts > MAX_ATTEMPTS) {
      return false;
    }

    const stored = await this.redis.get(codeKey(phone));
    if (!stored || stored !== code) {
      return false;
    }

    await this.redis.del(codeKey(phone));
    return true;
  }
}
