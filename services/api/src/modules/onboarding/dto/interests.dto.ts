import { ArrayMaxSize, ArrayMinSize, IsArray, IsIn } from 'class-validator';
import { INTERESTS, INTERESTS_REQUIRED_COUNT } from '@app/shared-types';

const VALID_INTERESTS = INTERESTS.map((v) => v.value);

export class InterestsDto {
  @IsArray()
  @ArrayMinSize(INTERESTS_REQUIRED_COUNT)
  @ArrayMaxSize(INTERESTS_REQUIRED_COUNT)
  @IsIn(VALID_INTERESTS, { each: true })
  interests!: string[];
}
