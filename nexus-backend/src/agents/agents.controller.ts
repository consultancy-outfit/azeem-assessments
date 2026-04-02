import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common';
import { AgentsService } from './agents.service';

@Controller('agents')
export class AgentsController {
  constructor(private readonly agentsService: AgentsService) {}

  @Get('templates')
  templates() {
    return this.agentsService.templates();
  }

  @Post()
  create(@Body() body: Record<string, unknown>) {
    return this.agentsService.create(body as never);
  }

  @Get()
  list(@Query('sessionId') sessionId?: string, @Query('userId') userId?: string) {
    return this.agentsService.list(sessionId, userId);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.agentsService.update(id, body as never);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.agentsService.remove(id);
  }
}
