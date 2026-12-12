import {
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PromptCategory } from '@prisma/client';

const CATEGORIES: PromptCategory[] = [
  'heart_to_heart',
  'humor',
  'about_me',
  'date_night',
  'self_care',
  'lets_talk',
  'nostalgia',
  'my_world',
  'who_i_want',
];

export class PromptAnswerDto {
  @IsIn(CATEGORIES)
  category!: PromptCategory;

  @IsString()
  @MaxLength(200)
  promptId!: string;

  @IsString()
  @MaxLength(300)
  answerText!: string;
}

export class PromptsDto {
  @IsArray()
  @ArrayMaxSize(3)
  @ValidateNested({ each: true })
  @Type(() => PromptAnswerDto)
  prompts!: PromptAnswerDto[];
}
