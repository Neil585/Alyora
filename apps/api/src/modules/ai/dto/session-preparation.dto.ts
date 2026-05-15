import { IsOptional, IsString, IsUUID } from 'class-validator';

export class SessionPreparationDto {
  @IsUUID()
  sessionId!: string;

  @IsOptional()
  @IsString()
  userNotes?: string;
}
