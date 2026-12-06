import { Body, Controller, Param, Post } from '@nestjs/common';
import { OrdersService, type CheckoutBody } from '../orders/orders.service.js';

type VerifyBody = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type CouponBody = { code: string; product_slug?: string };
type ResendBody = { email: string; order_number?: string };

@Controller('checkout')
export class CheckoutController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  checkout(@Body() body: CheckoutBody) {
    return this.orders.createCheckout(body);
  }

  @Post('coupon')
  async coupon(@Body() body: CouponBody) {
    const product = await this.orders.getStorefrontProduct(body.product_slug);
    const result = await this.orders.validateCoupon(body.code, product);
    return {
      valid: true,
      code: result.coupon.code,
      type: result.coupon.type,
      value: result.coupon.value,
      discount_paise: result.discount_paise,
      price_paise: product.price_paise,
      final_paise: product.price_paise - result.discount_paise,
    };
  }

  @Post('resend-link')
  resend(@Body() body: ResendBody) {
    return this.orders.resendLink(body);
  }

  @Post(':orderNumber/verify')
  verify(@Param('orderNumber') orderNumber: string, @Body() body: VerifyBody) {
    return this.orders.verifyPayment(orderNumber, body);
  }

  @Post(':orderNumber/payment-started')
  paymentStarted(@Param('orderNumber') orderNumber: string) {
    return this.orders.markPaymentStarted(orderNumber);
  }

  @Post(':orderNumber/payment-failed')
  paymentFailed(@Param('orderNumber') orderNumber: string) {
    return this.orders.markPaymentFailed(orderNumber);
  }

  @Post(':orderNumber/demo-complete')
  demoComplete(@Param('orderNumber') orderNumber: string) {
    return this.orders.demoComplete(orderNumber);
  }
}