import { Type } from 'class-transformer';
import { IsArray, IsString, ValidateNested } from 'class-validator';

class OnboardingAnswerDto {
  @IsString()
  questionKey!: string;

  value!: string | number | boolean | string[];
}

export class SaveOnboardingDto {
  @IsString()
  version!: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OnboardingAnswerDto)
  answers!: OnboardingAnswerDto[];
}
