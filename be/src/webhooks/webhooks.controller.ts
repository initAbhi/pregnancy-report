import {
  BadRequestException,
  Controller,
  Headers,
  Post,
  Req,
} from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';
import { OrdersService } from '../orders/orders.service.js';
import { RazorpayService } from '../razorpay/razorpay.service.js';

type RazorpayWebhook = {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        status?: string;
      };
    };
  };
};

@Controller('webhooks')
export class WebhooksController {
  constructor(
    private readonly razorpay: RazorpayService,
    private readonly orders: OrdersService,
  ) {}

  @Post('razorpay')
  async handleRazorpay(
    @Req() req: RawBodyRequest<Request>,
    @Headers('x-razorpay-event-id') eventId: string | undefined,
    @Headers('x-razorpay-signature') signature: string | undefined,
  ) {
    const raw = req.rawBody;
    if (!raw?.length) {
      throw new BadRequestException('Missing raw body');
    }
    if (!signature || !this.razorpay.verifyWebhookSignature(raw, signature)) {
      throw new BadRequestException('Invalid webhook signature');
    }

    let body: RazorpayWebhook;
    try {
      body = JSON.parse(raw.toString('utf8')) as RazorpayWebhook;
    } catch {
      throw new BadRequestException('Invalid JSON');
    }

    if (body.event !== 'payment.captured') {
      return { ok: true, handled: false };
    }

    const resolvedEventId =
      eventId ||
      `${body.payload?.payment?.entity?.id ?? 'payment'}-${body.payload?.payment?.entity?.order_id ?? 'order'}`;

    const payment = body.payload?.payment?.entity;
    const razorpayOrderId = payment?.order_id;
    const razorpayPaymentId = payment?.id;

    if (!razorpayOrderId || !razorpayPaymentId) {
      return { ok: true, handled: false };
    }

    const result = await this.orders.processWebhookPaymentCaptured({
      eventId: resolvedEventId,
      razorpayOrderId,
      razorpayPaymentId,
      rawPayload: body,
    });

    return { ok: true, handled: true, result };
  }
}