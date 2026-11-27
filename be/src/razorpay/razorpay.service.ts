import { Injectable } from '@nestjs/common';
import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import { envOptional } from '../config/env.js';

@Injectable()
export class RazorpayService {
  private client: InstanceType<typeof Razorpay> | null = null;

  private getClient(): InstanceType<typeof Razorpay> {
    if (!this.client) {
      const key_id = envOptional('RAZORPAY_KEY_ID');
      const key_secret = envOptional('RAZORPAY_KEY_SECRET');
      if (!key_id || !key_secret) {
        throw new Error('Razorpay credentials not configured');
      }
      this.client = new Razorpay({ key_id, key_secret });
    }
    return this.client;
  }

  getKeyId(): string {
    return envOptional('RAZORPAY_KEY_ID');
  }

  async createOrder(amountPaise: number, receipt: string): Promise<{
    id: string;
    amount: number;
    currency: string;
  }> {
    const order = await this.getClient().orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt,
    });
    return {
      id: order.id,
      amount: Number(order.amount),
      currency: order.currency,
    };
  }

  verifyPaymentSignature(
    razorpayOrderId: string,
    razorpayPaymentId: string,
    razorpaySignature: string,
  ): boolean {
    const secret = envOptional('RAZORPAY_KEY_SECRET');
    if (!secret) return false;
    const body = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expected = crypto
      .createHmac('sha256', secret)
      .update(body)
      .digest('hex');
    return timingSafeEqualHex(expected, razorpaySignature);
  }

  verifyWebhookSignature(rawBody: Buffer, signature: string): boolean {
    const secret = envOptional('RAZORPAY_WEBHOOK_SECRET');
    if (!secret || !signature) return false;
    const expected = crypto
      .createHmac('sha256', secret)
      .update(rawBody)
      .digest('hex');
    return timingSafeEqualHex(expected, signature);
  }
}

function timingSafeEqualHex(a: string, b: string): boolean {
  try {
    const ba = Buffer.from(a, 'utf8');
    const bb = Buffer.from(b, 'utf8');
    if (ba.length !== bb.length) return false;
    return crypto.timingSafeEqual(ba, bb);
  } catch {
    return false;
  }
}