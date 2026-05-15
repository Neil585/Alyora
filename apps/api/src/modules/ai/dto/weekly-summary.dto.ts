import { IsBoolean, IsDateString, IsOptional } from 'class-validator';

export class WeeklySummaryDto {
  @IsDateString()
  weekStart!: string;

  @IsOptional()
  @IsBoolean()
  forceRegenerate?: boolean;
}
