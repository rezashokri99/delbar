import { ArrayMaxSize, ArrayMinSize, IsArray, IsIn } from 'class-validator';
import {
  PARTNER_VALUES,
  PARTNER_VALUES_REQUIRED_COUNT,
} from '@app/shared-types';

const VALID_VALUES = PARTNER_VALUES.map((v) => v.value);

export class PartnerValuesDto {
  @IsArray()
  @ArrayMinSize(PARTNER_VALUES_REQUIRED_COUNT)
  @ArrayMaxSize(PARTNER_VALUES_REQUIRED_COUNT)
  @IsIn(VALID_VALUES, { each: true })
  values!: string[];
}
