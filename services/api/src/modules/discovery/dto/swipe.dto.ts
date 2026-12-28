import { IsEnum, IsOptional, IsString, ValidateIf } from 'class-validator';
import { SwipeAction } from '@prisma/client';

export class SwipeDto {
  @ValidateIf((o) => !o.targetDuoId)
  @IsString()
  targetUserId?: string;

  @ValidateIf((o) => !o.targetUserId)
  @IsString()
  targetDuoId?: string;

  @IsEnum(SwipeAction)
  action!: SwipeAction;
}
