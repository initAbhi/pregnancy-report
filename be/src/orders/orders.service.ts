import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  generateDownloadToken,
  generateOrderNumber,
  isValidEmail,
  isValidIndianMobile,
  normalizeEmail,
  normalizePhone,
} from '../common/order.util.js';
import { envBool } from '../config/env.js';
import {
  DbService,
  type CouponRow,
  type OrderRow,
  type ProductRow,
} from '../db/db.service.js';
import { EmailService } from '../email/email.service.js';
import { RazorpayService } from '../razorpay/razorpay.service.js';

export type CheckoutBody = {
  customer_name: string;
  email?: string;
  phone?: string;
  coupon_code?: string;
  attribution?: Record<string, unknown>;
  product_slug?: string;
};

@Injectable()
export class OrdersService {
  constructor(
    private readonly db: DbService,
    private readonly razorpay: RazorpayService,
    private readonly email: EmailService,
  ) {}

  async getStorefrontProduct(slug?: string): Promise<ProductRow> {
    const requested = slug?.trim() || 'complete-pregnancy-bundle';
    const result = await this.db.query<ProductRow>(
      `SELECT * FROM products WHERE slug = $1 AND active = true LIMIT 1`,
      [requested],
    );
    const product = result.rows[0];
    if (!product) {
      throw new NotFoundException('Product not available');
    }
    return product;
  }

  async listStorefrontProducts(): Promise<ProductRow[]> {
    const result = await this.db.query<ProductRow>(
      `SELECT * FROM products WHERE active = true ORDER BY price_paise ASC`,
    );
    return result.rows;
  }

  async validateCoupon(
    code: string,
    product?: ProductRow,
  ): Promise<{ discount_paise: number; coupon: CouponRow }> {
    const p = product ?? (await this.getStorefrontProduct());
    const coupon = await this.findActiveCoupon(code);
    const discount = this.couponDiscountPaise(coupon, p.price_paise);
    return { discount_paise: discount, coupon };
  }

  async createCheckout(body: CheckoutBody) {
    const name = body.customer_name?.trim();
    if (!name) {
      throw new BadRequestException('customer_name is required');
    }

    const emailRaw = normalizeEmail(body.email ?? '');
    const phoneRaw = normalizePhone(body.phone ?? '');
    if (emailRaw && !isValidEmail(emailRaw)) {
      throw new BadRequestException('Please enter a valid email address');
    }
    if (phoneRaw && !isValidIndianMobile(phoneRaw)) {
      throw new BadRequestException('Please enter a valid 10-digit mobile number');
    }
    if (!emailRaw && !phoneRaw) {
      throw new BadRequestException('Please enter an email or a mobile number');
    }
    const email = emailRaw || null;
    const phone = phoneRaw || null;

    const product = await this.getStorefrontProduct(body.product_slug);
    let discountPaise = 0;
    let couponCode: string | null = null;

    if (body.coupon_code?.trim()) {
      const validated = await this.validateCoupon(body.coupon_code, product);
      discountPaise = validated.discount_paise;
      couponCode = validated.coupon.code.toUpperCase();
    }

    const amountPaise = product.price_paise - discountPaise;
    if (amountPaise < 100) {
      throw new BadRequestException('Invalid order amount');
    }

    let orderNumber = generateOrderNumber();
    for (let attempt = 0; attempt < 5; attempt++) {
      const dup = await this.db.query(
        `SELECT 1 FROM orders WHERE order_number = $1`,
        [orderNumber],
      );
      if (!dup.rowCount) break;
      orderNumber = generateOrderNumber();
    }

    const insert = await this.db.query<OrderRow>(
      `INSERT INTO orders (
        order_number, product_id, customer_name, email, phone,
        amount_paise, status, coupon_code, discount_paise, attribution
      ) VALUES ($1, $2, $3, $4, $5, $6, 'pending', $7, $8, $9::jsonb)
      RETURNING *`,
      [
        orderNumber,
        product.id,
        name,
        email,
        phone,
        amountPaise,
        couponCode,
        discountPaise,
        JSON.stringify(body.attribution ?? {}),
      ],
    );
    const order = insert.rows[0]!;

    const demo = envBool('DEMO_PAYMENTS', false);
    const keyId = this.razorpay.getKeyId();
    let razorpayOrderId: string;

    if (demo && !keyId) {
      razorpayOrderId = `order_demo_${orderNumber}`;
    } else {
      const rzOrder = await this.razorpay.createOrder(amountPaise, orderNumber);
      razorpayOrderId = rzOrder.id;
    }

    await this.db.query(
      `UPDATE orders SET razorpay_order_id = $1, updated_at = NOW() WHERE id = $2`,
      [razorpayOrderId, order.id],
    );

    return {
      order_number: orderNumber,
      amount_paise: amountPaise,
      currency: 'INR',
      razorpay_order_id: razorpayOrderId,
      razorpay_key_id: keyId || null,
      demo_available: demo,
      customer: { name, email, phone },
      product: {
        slug: product.slug,
        name: product.name,
        price_paise: product.price_paise,
      },
      discount_paise: discountPaise,
      coupon_code: couponCode,
    };
  }

  async markPaymentStarted(orderNumber: string) {
    await this.requireOrder(orderNumber);
    return { ok: true };
  }

  async markPaymentFailed(orderNumber: string) {
    const result = await this.db.query<OrderRow>(
      `UPDATE orders SET status = 'failed', updated_at = NOW()
       WHERE order_number = $1 AND status = 'pending'
       RETURNING *`,
      [orderNumber],
    );
    if (!result.rows[0]) {
      await this.requireOrder(orderNumber);
    }
    return { ok: true };
  }

  async verifyPayment(
    orderNumber: string,
    payload: {
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
    },
  ) {
    const order = await this.requireOrder(orderNumber);

    if (order.status === 'paid') {
      return this.paidOrderResponse(order);
    }

    if (
      !payload.razorpay_order_id ||
      !payload.razorpay_payment_id ||
      !payload.razorpay_signature
    ) {
      throw new BadRequestException('Missing Razorpay payment fields');
    }

    if (order.razorpay_order_id !== payload.razorpay_order_id) {
      throw new BadRequestException('Razorpay order mismatch');
    }

    const valid = this.razorpay.verifyPaymentSignature(
      payload.razorpay_order_id,
      payload.razorpay_payment_id,
      payload.razorpay_signature,
    );
    if (!valid) {
      throw new BadRequestException('Invalid payment signature');
    }

    const paid = await this.markOrderPaid({
      orderNumber,
      razorpayPaymentId: payload.razorpay_payment_id,
      razorpaySignature: payload.razorpay_signature,
    });
    return this.paidOrderResponse(paid);
  }

  async demoComplete(orderNumber: string) {
    if (!envBool('DEMO_PAYMENTS', false)) {
      throw new BadRequestException('Demo payments disabled');
    }
    const order = await this.requireOrder(orderNumber);
    if (order.status === 'paid') {
      return this.paidOrderResponse(order);
    }
    const paid = await this.markOrderPaid({
      orderNumber,
      razorpayPaymentId: `demo_${orderNumber}`,
      razorpaySignature: 'demo',
    });
    return this.paidOrderResponse(paid);
  }

  async resendLink(body: { email: string; order_number?: string }) {
    const email = normalizeEmail(body.email ?? '');
    if (!email) throw new BadRequestException('email is required');

    let order: OrderRow | undefined;
    if (body.order_number) {
      const row = await this.db.query<OrderRow>(
        `SELECT * FROM orders WHERE order_number = $1 AND email = $2 AND status = 'paid'`,
        [body.order_number, email],
      );
      order = row.rows[0];
    } else {
      const row = await this.db.query<OrderRow>(
        `SELECT * FROM orders WHERE email = $1 AND status = 'paid'
         ORDER BY paid_at DESC NULLS LAST LIMIT 1`,
        [email],
      );
      order = row.rows[0];
    }

    if (!order?.download_token) {
      throw new NotFoundException('No paid order found for this email');
    }

    await this.email.sendDownloadLink({
      to: email,
      customerName: order.customer_name,
      orderNumber: order.order_number,
      downloadToken: order.download_token,
    });

    return { ok: true, order_number: order.order_number };
  }

  async getDownloadMeta(token: string) {
    const row = await this.db.query<
      OrderRow & {
        download_limit: number;
        product_name: string;
        product_slug: string;
      }
    >(
      `SELECT o.*, p.download_limit, p.name AS product_name, p.slug AS product_slug
       FROM orders o
       JOIN products p ON p.id = o.product_id
       WHERE o.download_token = $1`,
      [token],
    );
    const order = row.rows[0];
    if (!order || order.status !== 'paid') {
      throw new NotFoundException('Download not found');
    }

    const expired =
      !order.download_expires_at ||
      order.download_expires_at.getTime() < Date.now();
    const remaining = Math.max(0, order.download_limit - order.download_count);

    return {
      order_number: order.order_number,
      customer_name: order.customer_name,
      email: order.email,
      product_name: order.product_name,
      product_slug: order.product_slug,
      expires_at: order.download_expires_at,
      download_count: order.download_count,
      download_limit: order.download_limit,
      downloads_remaining: remaining,
      expired,
      file_url: `/api/v1/download/${token}/file`,
    };
  }

  async captureDownloadSlot(token: string): Promise<OrderRow> {
    const result = await this.db.query<OrderRow>(
      `UPDATE orders o
       SET download_count = o.download_count + 1, updated_at = NOW()
       FROM products p
       WHERE o.download_token = $1
         AND o.product_id = p.id
         AND o.status = 'paid'
         AND o.download_expires_at > NOW()
         AND o.download_count < p.download_limit
       RETURNING o.*`,
      [token],
    );
    const order = result.rows[0];
    if (!order) {
      throw new BadRequestException('Download unavailable or limit reached');
    }
    return order;
  }

  async processWebhookPaymentCaptured(payload: {
    eventId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    rawPayload: unknown;
  }): Promise<'processed' | 'duplicate' | 'ignored'> {
    const inserted = await this.db.query(
      `INSERT INTO webhook_events (event_id, payload)
       VALUES ($1, $2::jsonb)
       ON CONFLICT (event_id) DO NOTHING
       RETURNING id`,
      [payload.eventId, JSON.stringify(payload.rawPayload)],
    );
    if (!inserted.rowCount) return 'duplicate';

    const orderRow = await this.db.query<OrderRow>(
      `SELECT * FROM orders WHERE razorpay_order_id = $1 LIMIT 1`,
      [payload.razorpayOrderId],
    );
    const order = orderRow.rows[0];
    if (!order) return 'ignored';
    if (order.status === 'paid') return 'processed';

    await this.markOrderPaid({
      orderNumber: order.order_number,
      razorpayPaymentId: payload.razorpayPaymentId,
      razorpaySignature: null,
    });
    return 'processed';
  }

  private async markOrderPaid(opts: {
    orderNumber: string;
    razorpayPaymentId: string;
    razorpaySignature: string | null;
  }): Promise<OrderRow> {
    const existing = await this.requireOrder(opts.orderNumber);
    if (existing.status === 'paid') return existing;

    const productRes = await this.db.query<ProductRow>(
      `SELECT * FROM products WHERE id = $1`,
      [existing.product_id],
    );
    const product = productRes.rows[0]!;
    const token = generateDownloadToken();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + product.download_expiry_days);

    const updated = await this.db.query<OrderRow>(
      `UPDATE orders
       SET status = 'paid',
           razorpay_payment_id = $2,
           razorpay_signature = $3,
           download_token = $4,
           download_expires_at = $5,
           paid_at = NOW(),
           updated_at = NOW()
       WHERE order_number = $1 AND status = 'pending'
       RETURNING *`,
      [
        opts.orderNumber,
        opts.razorpayPaymentId,
        opts.razorpaySignature,
        token,
        expiresAt,
      ],
    );

    let order = updated.rows[0];
    if (!order) {
      return this.requireOrder(opts.orderNumber);
    }

    if (order.coupon_code) {
      await this.db.query(
        `UPDATE coupons
         SET used_count = used_count + 1
         WHERE code = $1`,
        [order.coupon_code],
      );
    }

    order = (await this.requireOrder(opts.orderNumber)) as OrderRow;
    if (order.download_token && order.email) {
      await this.email.sendDownloadLink({
        to: order.email,
        customerName: order.customer_name,
        orderNumber: order.order_number,
        downloadToken: order.download_token,
      });
    }
    return order;
  }

  private paidOrderResponse(order: OrderRow) {
    return {
      ok: true,
      order_number: order.order_number,
      status: order.status,
      download_token: order.download_token,
      download_expires_at: order.download_expires_at,
    };
  }

  private async requireOrder(orderNumber: string): Promise<OrderRow> {
    const result = await this.db.query<OrderRow>(
      `SELECT * FROM orders WHERE order_number = $1`,
      [orderNumber],
    );
    const order = result.rows[0];
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  private async findActiveCoupon(code: string): Promise<CouponRow> {
    const normalized = code.trim().toUpperCase();
    const result = await this.db.query<CouponRow>(
      `SELECT * FROM coupons WHERE UPPER(code) = $1 LIMIT 1`,
      [normalized],
    );
    const coupon = result.rows[0];
    if (!coupon || !coupon.active) {
      throw new BadRequestException('Invalid coupon');
    }
    if (coupon.expires_at && coupon.expires_at.getTime() < Date.now()) {
      throw new BadRequestException('Coupon expired');
    }
    if (coupon.max_uses != null && coupon.used_count >= coupon.max_uses) {
      throw new BadRequestException('Coupon usage limit reached');
    }
    return coupon;
  }

  private couponDiscountPaise(coupon: CouponRow, pricePaise: number): number {
    if (coupon.type === 'percent') {
      return Math.min(
        pricePaise,
        Math.floor((pricePaise * coupon.value) / 100),
      );
    }
    return Math.min(pricePaise, coupon.value);
  }
}