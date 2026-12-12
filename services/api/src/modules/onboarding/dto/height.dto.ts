import { IsInt, Max, Min } from 'class-validator';

export class HeightDto {
  @IsInt()
  @Min(120)
  @Max(230)
  heightCm!: number;
}
