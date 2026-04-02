import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'azeem@example.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'strongPassword123' })
  @IsString()
  password!: string;

  @ApiPropertyOptional({
    example: 'b5072acd-c9ae-4498-92b3-1e3ea4b95513',
    description: 'Optional current guest session to preserve work on login.',
  })
  @IsOptional()
  @IsString()
  sessionId?: string;
}
