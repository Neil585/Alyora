import { IsDateString, IsIn, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateSessionDto {
  @IsOptional()
  @IsUUID()
  matchId?: string;

  @IsUUID()
  practitionerId!: string;

  @IsIn(['VIDEO', 'PHONE', 'IN_PERSON'])
  mode!: 'VIDEO' | 'PHONE' | 'IN_PERSON';

  @IsDateString()
  startsAt!: string;

  @IsDateString()
  endsAt!: string;

  @IsOptional()
  @IsString()
  userGoal?: string;
}
