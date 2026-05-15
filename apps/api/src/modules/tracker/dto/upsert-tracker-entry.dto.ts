import { IsArray, IsBoolean, IsDateString, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class UpsertTrackerEntryDto {
  @IsDateString()
  entryDate!: string;

  @IsInt()
  @Min(0)
  @Max(10)
  mood!: number;

  @IsInt()
  @Min(0)
  @Max(10)
  stress!: number;

  @IsInt()
  @Min(0)
  @Max(10)
  energy!: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10)
  sleepQuality?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10)
  socialConnection?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10)
  selfConfidence?: number;

  @IsArray()
  @IsString({ each: true })
  emotions!: string[];

  @IsArray()
  @IsString({ each: true })
  contextTags!: string[];

  @IsOptional()
  @IsString()
  note?: string;

  @IsBoolean()
  isPrivate!: boolean;
}
