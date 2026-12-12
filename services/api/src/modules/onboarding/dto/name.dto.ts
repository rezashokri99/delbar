import {
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class NameDto {
  @IsString()
  @MinLength(1)
  @MaxLength(30)
  @Matches(/^[A-Za-z\s'-]+$/, { message: 'firstName must be in Latin script' })
  firstName!: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  lastName?: string;
}
