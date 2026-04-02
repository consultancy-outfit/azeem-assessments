import { Body, Controller, Delete, Get, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ChatService } from './chat.service';

@ApiTags('Chat')
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('message')
  @ApiOperation({ summary: 'Send a chat message' })
  sendMessage(
    @Body()
    body: {
      content?: string;
      modelId?: string;
      sessionId: string;
      messageType?: 'text' | 'audio' | 'video' | 'image' | 'file';
      media?: {
        kind: 'audio' | 'video' | 'image' | 'file';
        name: string;
        mimeType: string;
        dataUrl?: string;
        sizeBytes?: number;
        durationMs?: number;
      } | null;
    },
  ) {
    return this.chatService.sendMessage(body);
  }

  @Post('switch-model')
  @ApiOperation({ summary: 'Switch the active model for the session' })
  switchModel(@Body() body: { newModelId: string; sessionId: string }) {
    return this.chatService.switchModel(body.newModelId, body.sessionId);
  }

  @Get('history')
  @ApiOperation({ summary: 'Get chat history for a session' })
  history(@Query('sessionId') sessionId: string) {
    return this.chatService.getHistory(sessionId);
  }

  @Delete('history')
  @ApiOperation({ summary: 'Clear chat history for a session' })
  clear(@Query('sessionId') sessionId: string) {
    return this.chatService.clearHistory(sessionId);
  }
}
