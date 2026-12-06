import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { AdminAuthGuard } from '../common/admin-auth.guard.js';
import { AdminService } from './admin.service.js';

type Audience = 'real' | 'test' | 'all';

function parseAudience(raw?: string): Audience {
  if (raw === 'test' || raw === 'all' || raw === 'real') return raw;
  return 'real';
}

@Controller('admin')
@UseGuards(AdminAuthGuard)
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('stats')
  stats(@Query('audience') audience?: string) {
    return this.admin.stats(parseAudience(audience));
  }

  @Get('orders')
  orders(
    @Query('status') status?: string,
    @Query('q') q?: string,
    @Query('audience') audience?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return this.admin.listOrders({
      status,
      q,
      audience: audience === 'real' || audience === 'test' || audience === 'all'
        ? audience
        : 'all',
      limit: limit ? Number.parseInt(limit, 10) : undefined,
      offset: offset ? Number.parseInt(offset, 10) : undefined,
    });
  }

  @Get('orders/:orderNumber')
  order(@Param('orderNumber') orderNumber: string) {
    return this.admin.getOrder(orderNumber);
  }

  @Get('customers')
  customers(@Query('audience') audience?: string) {
    return this.admin.listCustomers(parseAudience(audience));
  }
}
