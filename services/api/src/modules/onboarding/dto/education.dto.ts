import {
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { DegreeLevel } from '@prisma/client';

const DEGREES: DegreeLevel[] = [
  'high_school',
  'bachelor',
  'master',
  'prefer_not_to_say',
];

export class EducationDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  universityName?: string;

  @IsBoolean()
  universityVisible!: boolean;

  @IsOptional()
  @IsIn(DEGREES)
  degreeLevel?: DegreeLevel;

  @IsBoolean()
  degreeLevelVisible!: boolean;
}
