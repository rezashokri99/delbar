import { IsString, Length } from 'class-validator';

export class JoinDuoDto {
  @IsString()
  @Length(6, 8)
  inviteCode!: string;
}
