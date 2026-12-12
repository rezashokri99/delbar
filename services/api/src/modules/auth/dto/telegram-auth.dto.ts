import { IsInt, IsOptional, IsString } from 'class-validator';

/**
 * Shape of the payload the Telegram Login Widget hands back to the client,
 * which forwards it here as-is for server-side HMAC verification.
 * https://core.telegram.org/widgets/login
 */
export class TelegramAuthDto {
  @IsInt()
  id!: number;

  @IsString()
  first_name!: string;

  @IsOptional()
  @IsString()
  last_name?: string;

  @IsOptional()
  @IsString()
  username?: string;

  @IsOptional()
  @IsString()
  photo_url?: string;

  @IsInt()
  auth_date!: number;

  @IsString()
  hash!: string;

  // allow forward-compatible extra fields without failing validation
  [key: string]: unknown;
}
