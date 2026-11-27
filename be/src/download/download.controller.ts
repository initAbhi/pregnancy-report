import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Res,
  StreamableFile,
} from '@nestjs/common';
import type { Response } from 'express';
import { createReadStream, existsSync } from 'node:fs';
import { basename } from 'node:path';
import { pdfAbsolutePath } from '../config/env.js';
import { OrdersService } from '../orders/orders.service.js';

@Controller('download')
export class DownloadController {
  constructor(private readonly orders: OrdersService) {}

  @Get(':token')
  meta(@Param('token') token: string) {
    return this.orders.getDownloadMeta(token);
  }

  @Get(':token/file')
  async file(@Param('token') token: string, @Res({ passthrough: true }) res: Response) {
    await this.orders.captureDownloadSlot(token);

    const pdfPath = pdfAbsolutePath();
    if (!existsSync(pdfPath)) {
      throw new NotFoundException('PDF file not found on server');
    }

    const filename = basename(pdfPath) || 'pregnancy-nutrition-guide.pdf';
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    const stream = createReadStream(pdfPath);
    return new StreamableFile(stream);
  }
}