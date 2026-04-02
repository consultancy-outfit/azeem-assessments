import { Body, Controller, Delete, Get, Post, Query, Param } from '@nestjs/common';
import { PromptsService } from './prompts.service';

@Controller('prompts')
export class PromptsController {
  constructor(private readonly promptsService: PromptsService) {}

  @Post('generate')
  generate(@Body() body: Record<string, unknown>) {
    return this.promptsService.generate(body as never);
  }

  @Post('regenerate')
  regenerate(@Body() body: { promptId: string; sessionId: string }) {
    return this.promptsService.regenerate(body.promptId, body.sessionId);
  }

  @Get('history')
  history(@Query('sessionId') sessionId: string) {
    return this.promptsService.history(sessionId);
  }

  @Delete(':promptId')
  delete(@Param('promptId') promptId: string, @Query('sessionId') sessionId: string) {
    return this.promptsService.delete(promptId, sessionId);
  }
}
