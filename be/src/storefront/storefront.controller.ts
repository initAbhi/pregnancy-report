import { Controller, Get } from '@nestjs/common';
import { envBool, envOptional } from '../config/env.js';
import { OrdersService } from '../orders/orders.service.js';

@Controller('storefront')
export class StorefrontController {
  constructor(private readonly orders: OrdersService) {}

  @Get()
  async storefront() {
    const product = await this.orders.getStorefrontProduct();
    const razorpayKey = envOptional('RAZORPAY_KEY_ID');
    const demo = envBool('DEMO_PAYMENTS', false);
    return {
      store: {
        name: envOptional('STORE_NAME') || 'Healthy Pregnancy',
        support_email:
          envOptional('SUPPORT_EMAIL') || 'ajay.yadav914086@gmail.com',
        support_phone: envOptional('SUPPORT_PHONE') || '+919140860635',
      },
      checkout: {
        razorpay_available: Boolean(razorpayKey),
        demo_available: demo,
        razorpay_key_id: razorpayKey || null,
      },
      product: {
        slug: product.slug,
        name: product.name,
        subtitle: product.subtitle,
        price_paise: product.price_paise,
        compare_at_paise: product.compare_at_paise,
        features: product.features,
        cover_url: product.cover_url,
        download_expiry_days: product.download_expiry_days,
        download_limit: product.download_limit,
      },
    };
  }
}