import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';

export class JobDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  workplace?: string;

  @IsBoolean()
  workplaceVisible!: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  jobTitle?: string;

  @IsBoolean()
  jobTitleVisible!: boolean;
}
