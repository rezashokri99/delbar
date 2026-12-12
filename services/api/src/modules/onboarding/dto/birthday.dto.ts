import { IsIn, IsInt, Max, Min } from 'class-validator';

export class BirthdayDto {
  @IsInt()
  @Min(1200)
  @Max(2200)
  year!: number;

  @IsInt()
  @Min(1)
  @Max(12)
  month!: number;

  @IsInt()
  @Min(1)
  @Max(31)
  day!: number;

  @IsIn(['jalali', 'gregorian'])
  calendar!: 'jalali' | 'gregorian';
}
