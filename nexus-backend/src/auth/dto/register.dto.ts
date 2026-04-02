import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'Azeem Aslam', minLength: 2 })
  @IsString()
  @MinLength(2)
  name!: string;

  @ApiProperty({ example: 'azeem@example.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'strongPassword123', minLength: 8 })
  @IsString()
  @MinLength(8)
  password!: string;

  @ApiProperty({ example: 'strongPassword123' })
  @IsString()
  confirmPassword!: string;

  @ApiPropertyOptional({
    example: 'b5072acd-c9ae-4498-92b3-1e3ea4b95513',
    description: 'Optional existing guest session to merge into the new user account.',
  })
  @IsOptional()
  @IsString()
  sessionId?: string;
}
