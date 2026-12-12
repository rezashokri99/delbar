import {
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { RelationshipGoal } from '@prisma/client';

const GOALS: RelationshipGoal[] = [
  'long_term',
  'life_partner',
  'casual',
  'meeting_people',
  'marriage',
  'friendship',
  'prefer_not_to_say',
];

export class GoalsDto {
  @IsIn(GOALS)
  relationshipGoal!: RelationshipGoal;

  @IsOptional()
  @IsString()
  @MaxLength(180)
  note?: string;

  @IsBoolean()
  visible!: boolean;
}
