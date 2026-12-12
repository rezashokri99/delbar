import { ArrayMinSize, IsArray, IsIn } from 'class-validator';
import { Gender } from '@prisma/client';

const GENDERS: Gender[] = ['male', 'female'];

export class GenderDto {
  @IsIn(GENDERS)
  gender!: Gender;

  @IsArray()
  @ArrayMinSize(1)
  @IsIn(GENDERS, { each: true })
  seekingGender!: Gender[];
}
