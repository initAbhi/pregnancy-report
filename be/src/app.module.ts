import { Module } from '@nestjs/common';
import { AdminController } from './admin/admin.controller.js';
import { AdminService } from './admin/admin.service.js';
import { CheckoutController } from './checkout/checkout.controller.js';
import { DbModule } from './db/db.module.js';
import { DownloadController } from './download/download.controller.js';
import { EmailService } from './email/email.service.js';
import { HealthController } from './health/health.controller.js';
import { OrdersService } from './orders/orders.service.js';
import { RazorpayService } from './razorpay/razorpay.service.js';
import { StorefrontController } from './storefront/storefront.controller.js';
import { WebhooksController } from './webhooks/webhooks.controller.js';

@Module({
  imports: [DbModule],
  controllers: [
    HealthController,
    StorefrontController,
    CheckoutController,
    DownloadController,
    WebhooksController,
    AdminController,
  ],
  providers: [OrdersService, EmailService, RazorpayService, AdminService],
})
export class AppModule {}