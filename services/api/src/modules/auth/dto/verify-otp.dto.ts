import { IsString, Length, Matches } from 'class-validator';

export class VerifyOtpDto {
  @IsString()
  @Matches(/^\+[1-9]\d{6,14}$/, {
    message: 'phone must be in E.164 format, e.g. +989121234567',
  })
  phone!: string;

  @IsString()
  @Length(6, 6)
  code!: string;
}
