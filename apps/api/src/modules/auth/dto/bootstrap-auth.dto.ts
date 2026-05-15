import { IsEmail, IsOptional, IsString, IsUUID } from 'class-validator';

export class BootstrapAuthDto {
  @IsUUID()
  supabaseAuthId!: string;

  @IsEmail()
  email!: string;

  @IsOptional()
  @IsString()
  locale?: string;

  @IsOptional()
  @IsString()
  timezone?: string;
}
