import { IsString } from 'class-validator';

export class SendRoseDto {
  @IsString()
  targetUserId!: string;
}
