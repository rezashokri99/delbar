import { ArrayMaxSize, IsArray, IsIn, IsOptional, IsString } from 'class-validator';
import { SmokingHabit, WantsKids } from '@prisma/client';

const SMOKING_HABITS: SmokingHabit[] = ['no', 'sometimes', 'yes', 'prefer_not_to_say'];
const WANTS_KIDS: WantsKids[] = ['yes', 'no', 'not_sure', 'prefer_not_to_say'];

export class LifestyleDto {
  @IsOptional()
  @IsIn(SMOKING_HABITS)
  smoking?: SmokingHabit;

  @IsOptional()
  @IsIn(WANTS_KIDS)
  wantsKids?: WantsKids;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(8)
  @IsString({ each: true })
  languages?: string[];
}
