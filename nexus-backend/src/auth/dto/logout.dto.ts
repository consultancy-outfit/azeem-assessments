import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class LogoutDto {
  @ApiPropertyOptional({
    example: 'user_123',
    description: 'Authenticated user id when logging out a signed-in account.',
  })
  @IsOptional()
  @IsString()
  userId?: string;

  @ApiPropertyOptional({
    example: 'b5072acd-c9ae-4498-92b3-1e3ea4b95513',
    description: 'Current session id to touch/invalidate during logout.',
  })
  @IsOptional()
  @IsString()
  sessionId?: string;
}
