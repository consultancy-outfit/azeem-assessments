import { Controller, Get, Param, Post, Body } from '@nestjs/common';
import { TokensService } from './tokens.service';

@Controller('tokens')
export class TokensController {
  constructor(private readonly tokensService: TokensService) {}

  @Post('track')
  track(@Body() body: Record<string, unknown>) {
    return this.tokensService.track(body as never);
  }

  @Get('session/:sessionId')
  sessionStats(@Param('sessionId') sessionId: string) {
    return this.tokensService.getSessionStats(sessionId);
  }

  @Get('user/:userId')
  userStats(@Param('userId') userId: string) {
    return this.tokensService.getUserStats(userId);
  }
}
