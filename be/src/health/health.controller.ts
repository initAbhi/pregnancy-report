import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
  health() {
    return {
      status: 'ok',
      service: 'pregnancy-store-api',
      timestamp: new Date().toISOString(),
    };
  }
}