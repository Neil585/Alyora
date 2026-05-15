import { Type } from 'class-transformer';
import { IsBoolean, IsIn, IsString, ValidateNested } from 'class-validator';

const consentTypes = ['TERMS', 'PRIVACY', 'AI_PROCESSING', 'HEALTH_DATA', 'MARKETING'] as const;
export type ConsentTypeDto = (typeof consentTypes)[number];

class ConsentDto {
  @IsIn(consentTypes)
  type!: ConsentTypeDto;

  @IsString()
  version!: string;

  @IsBoolean()
  accepted!: boolean;
}

export class SaveConsentsDto {
  @ValidateNested({ each: true })
  @Type(() => ConsentDto)
  consents!: ConsentDto[];
}
