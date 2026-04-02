import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ModelsService } from './models.service';

@ApiTags('Models')
@Controller('models')
export class ModelsController {
  constructor(private readonly modelsService: ModelsService) {}

  @Get()
  @ApiOperation({ summary: 'List models with optional filters' })
  list(@Query() query: Record<string, string>) {
    return this.modelsService.list(query);
  }

  @Get('labs')
  @ApiOperation({ summary: 'List labs/providers with model counts' })
  labs() {
    return this.modelsService.getLabs();
  }

  @Get('trending')
  @ApiOperation({ summary: 'Get trending models' })
  trending() {
    return this.modelsService.getTrending();
  }

  @Get('featured')
  @ApiOperation({ summary: 'Get featured models' })
  featured() {
    return this.modelsService.getFeatured();
  }

  @Get('compare')
  @ApiOperation({ summary: 'Compare up to three models' })
  compare(@Query('ids') ids: string) {
    return this.modelsService.compare(ids);
  }

  @Get(':modelId')
  @ApiOperation({ summary: 'Get model details by modelId' })
  getModel(@Param('modelId') modelId: string) {
    return this.modelsService.getModel(modelId);
  }

  @Post('recommend')
  @ApiOperation({ summary: 'Recommend best-fit models for a use case' })
  recommend(@Body() body: Record<string, unknown>) {
    return this.modelsService.recommend(body as never);
  }
}
