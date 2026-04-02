import { Body, Controller, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { OptionalJwtGuard } from '../common/guards/optional-jwt.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { SessionsService } from './sessions.service';

@Controller('sessions')
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Post('init')
  init(@Body() body: { sessionId?: string; userId?: string; isGuest?: boolean }) {
    return this.sessionsService.initSession({
      sessionId: body.sessionId,
      userId: body.userId ?? null,
      isGuest: body.isGuest ?? !body.userId,
    });
  }

  @Get(':sessionId')
  @UseGuards(OptionalJwtGuard)
  getSession(@Param('sessionId') sessionId: string, @CurrentUser() user: unknown) {
    return this.sessionsService.getSession(sessionId, user);
  }

  @Put(':sessionId')
  updateSession(@Param('sessionId') sessionId: string, @Body() body: Record<string, unknown>) {
    return this.sessionsService.updateSession(sessionId, body);
  }

  @Post('merge')
  merge(@Body() body: { guestSessionId: string; userId: string }) {
    return this.sessionsService.mergeGuestSession(body.guestSessionId, body.userId);
  }

  @Get()
  list(@Query('userId') userId?: string) {
    return this.sessionsService.listSessions(userId);
  }
}
