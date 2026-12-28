import { IsString } from 'class-validator';

export class SaveAnthemDto {
  @IsString()
  trackId!: string;
}
