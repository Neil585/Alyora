import { IsArray, IsInt, IsOptional, IsString } from 'class-validator';

class MatchingPreferencesDto {
  @IsArray()
  @IsString({ each: true })
  languages!: string[];

  @IsArray()
  @IsString({ each: true })
  sessionModes!: string[];

  @IsOptional()
  @IsInt()
  maxPriceCents?: number;

  @IsArray()
  @IsString({ each: true })
  specialties!: string[];
}

export class RunMatchingDto {
  preferences!: MatchingPreferencesDto;
}
