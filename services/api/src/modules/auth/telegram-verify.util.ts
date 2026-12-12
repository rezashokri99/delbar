import { createHash, createHmac } from 'crypto';
import { TelegramAuthDto } from './dto/telegram-auth.dto';

const MAX_AUTH_AGE_SECONDS = 24 * 60 * 60;

/**
 * Verifies a Telegram Login Widget payload per the official spec:
 * https://core.telegram.org/widgets/login#checking-authorization
 *
 * secret_key = SHA256(bot_token)
 * data_check_string = all fields except `hash`, sorted by key, joined "\n"
 * expected_hash = HMAC-SHA256(data_check_string, secret_key)
 */
export function verifyTelegramAuth(
  payload: TelegramAuthDto,
  botToken: string,
): boolean {
  const { hash, ...rest } = payload;

  const dataCheckString = Object.keys(rest)
    .filter((key) => rest[key] !== undefined)
    .sort()
    .map((key) => `${key}=${rest[key]}`)
    .join('\n');

  const secretKey = createHash('sha256').update(botToken).digest();
  const expectedHash = createHmac('sha256', secretKey)
    .update(dataCheckString)
    .digest('hex');

  if (expectedHash !== hash) {
    return false;
  }

  const ageSeconds = Math.floor(Date.now() / 1000) - payload.auth_date;
  return ageSeconds >= 0 && ageSeconds <= MAX_AUTH_AGE_SECONDS;
}
