import { Controller, Get } from '@nestjs/common';
import { envBool, envOptional } from '../config/env.js';
import { OrdersService } from '../orders/orders.service.js';

@Controller('storefront')
export class StorefrontController {
  constructor(private readonly orders: OrdersService) {}

  @Get()
  async storefront() {
    const products = await this.orders.listStorefrontProducts();
    const product =
      products.find((p) => p.slug === 'complete-pregnancy-bundle') ??
      products[0] ??
      (await this.orders.getStorefrontProduct());
    const razorpayKey = envOptional('RAZORPAY_KEY_ID');
    const demo = envBool('DEMO_PAYMENTS', false);
    const mapProduct = (p: (typeof products)[number]) => ({
      slug: p.slug,
      name: p.name,
      subtitle: p.subtitle,
      price_paise: p.price_paise,
      compare_at_paise: p.compare_at_paise,
      features: p.features,
      cover_url: p.cover_url,
      download_expiry_days: p.download_expiry_days,
      download_limit: p.download_limit,
    });
    return {
      store: {
        name: envOptional('STORE_NAME') || 'Healthy Pregnancy',
        support_email:
          envOptional('SUPPORT_EMAIL') || 'support@trustexpertz.com',
      },
      checkout: {
        razorpay_available: Boolean(razorpayKey),
        demo_available: demo,
        razorpay_key_id: razorpayKey || null,
      },
      product: mapProduct(product),
      products: products.map(mapProduct),
    };
  }
}