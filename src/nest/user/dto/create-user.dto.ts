import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ maxLength: 255, format: 'email' })
  @IsEmail()
  @MaxLength(255)
  email!: string;

  @ApiProperty({ minLength: 6, maxLength: 255 })
  @IsString()
  @MinLength(6)
  @MaxLength(255)
  password!: string;

  @ApiProperty({ enum: ['applicant', 'company', 'admin'] })
  @IsEnum(['applicant', 'company', 'admin'] as const)
  role!: 'applicant' | 'company' | 'admin';
}
