import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello() {
    return {
      status: 'ok',
      message: 'NexusAI API index',
      docs: '/api/docs',
      health: '/api/v1/health',
      prefix: '/api/v1',
    };
  }

  health() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      dbStatus: 'mock-connected',
    };
  }
}
