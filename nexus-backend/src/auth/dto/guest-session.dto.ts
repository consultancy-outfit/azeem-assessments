import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class GuestSessionDto {
  @ApiPropertyOptional({
    example: 'b5072acd-c9ae-4498-92b3-1e3ea4b95513',
    description: 'Optional preferred session id; usually omitted for auto-generation.',
  })
  @IsOptional()
  @IsString()
  sessionId?: string;
}
