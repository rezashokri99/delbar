import { IsIn, IsInt, IsString, Max, MaxLength, Min } from 'class-validator';

export class VoicePromptDto {
  @IsString()
  @MaxLength(200)
  promptId!: string;

  @IsInt()
  @Min(1)
  @Max(30)
  durationSeconds!: number;

  @IsIn(['public', 'matches_only'])
  visibility!: 'public' | 'matches_only';
}
