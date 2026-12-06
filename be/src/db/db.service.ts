import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Pool, type QueryResult, type QueryResultRow } from 'pg';
import { envOptional, envString } from '../config/env.js';

const PRODUCT_SEEDS = [
  {
    slug: 'pregnancy-nutrition-guide',
    name: 'Healthy Pregnancy Diet Guide',
    subtitle: '140 illustrated pages for all 40 weeks, written around Indian food',
    price_paise: 19900,
    compare_at_paise: 29900,
    features: [
      'Week-by-week baby and mother pages',
      'Indian meal ideas for each week',
      '7-day vegetarian and non-vegetarian plans',
      'Instant PDF · lifetime access',
      'Get it in any language',
    ],
    download_expiry_days: 36500,
    download_limit: 9999,
    cover_url: null as string | null,
  },
  {
    slug: 'complete-pregnancy-bundle',
    name: 'Complete Pregnancy Bundle',
    subtitle:
      'Five printable guides for pregnancy, movement, birth, postpartum and newborn days',
    price_paise: 49900,
    compare_at_paise: 150000,
    features: [
      'Healthy Pregnancy Diet Guide — week-by-week Indian meals and baby notes',
      'Move Together — gentle prenatal partner exercises',
      'Hospital Bag & Birth Planner — calm packing and birth checklists',
      'First 40 Days — postpartum recovery and newborn care planner',
      'Newborn 90 Days + Log — daily feed, sleep and care trackers',
      'Instant download · lifetime access',
      'Get it in any language',
    ],
    download_expiry_days: 36500,
    download_limit: 9999,
    cover_url: null as string | null,
  },
];

export type ProductRow = {
  id: number;
  slug: string;
  name: string;
  subtitle: string | null;
  price_paise: number;
  compare_at_paise: number | null;
  features: unknown;
  download_expiry_days: number;
  download_limit: number;
  cover_url: string | null;
  active: boolean;
};

export type OrderRow = {
  id: number;
  order_number: string;
  product_id: number;
  customer_name: string;
  email: string | null;
  phone: string | null;
  amount_paise: number;
  status: 'pending' | 'paid' | 'failed' | 'refunded';
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  razorpay_signature: string | null;
  coupon_code: string | null;
  discount_paise: number;
  download_token: string | null;
  download_expires_at: Date | null;
  download_count: number;
  paid_at: Date | null;
  attribution: Record<string, unknown>;
  created_at: Date;
  updated_at: Date;
};

export type CouponRow = {
  id: number;
  code: string;
  type: 'percent' | 'flat';
  value: number;
  active: boolean;
  max_uses: number | null;
  used_count: number;
  expires_at: Date | null;
};

@Injectable()
export class DbService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DbService.name);
  private pool!: Pool;

  async onModuleInit(): Promise<void> {
    const connectionString = envOptional('DATABASE_URL');
    if (connectionString) {
      this.pool = new Pool({ connectionString });
    } else {
      this.pool = new Pool({
        host: envString('PGHOST', 'localhost'),
        port: Number.parseInt(envOptional('PGPORT', '5432'), 10),
        user: envString('PGUSER', 'postgres'),
        password: envOptional('PGPASSWORD'),
        database: envString('PGDATABASE', 'pregnancy_store'),
      });
    }
    await this.ensureSchema();
    await this.relaxOrderContactConstraints();
    await this.seedProducts();
    await this.seedCoupons();
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool?.end();
  }

  query<T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ): Promise<QueryResult<T>> {
    return this.pool.query<T>(text, params);
  }

  private async ensureSchema(): Promise<void> {
    const exists = await this.pool.query<{ reg: string | null }>(
      `SELECT to_regclass('public.products') AS reg`,
    );
    if (exists.rows[0]?.reg) {
      this.logger.log('Database schema already present');
      return;
    }

    const schemaPath = join(
      dirname(fileURLToPath(import.meta.url)),
      'schema.sql',
    );
    const sql = readFileSync(schemaPath, 'utf8');
    await this.pool.query(sql);
    this.logger.log('Applied database schema');
  }

  private async relaxOrderContactConstraints(): Promise<void> {
    await this.pool.query(
      `ALTER TABLE orders ALTER COLUMN email DROP NOT NULL`,
    ).catch(() => undefined);
  }

  private async seedProducts(): Promise<void> {
    for (const product of PRODUCT_SEEDS) {
      await this.pool.query(
        `INSERT INTO products (
          slug, name, subtitle, price_paise, compare_at_paise, features,
          download_expiry_days, download_limit, cover_url, active
        ) VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9, true)
        ON CONFLICT (slug) DO UPDATE SET
          name = EXCLUDED.name,
          subtitle = EXCLUDED.subtitle,
          price_paise = EXCLUDED.price_paise,
          compare_at_paise = EXCLUDED.compare_at_paise,
          features = EXCLUDED.features,
          download_expiry_days = EXCLUDED.download_expiry_days,
          download_limit = EXCLUDED.download_limit,
          cover_url = EXCLUDED.cover_url,
          active = true`,
        [
          product.slug,
          product.name,
          product.subtitle,
          product.price_paise,
          product.compare_at_paise,
          JSON.stringify(product.features),
          product.download_expiry_days,
          product.download_limit,
          product.cover_url,
        ],
      );
    }
  }

  private async seedCoupons(): Promise<void> {
    await this.pool.query(
      `INSERT INTO coupons (code, type, value, active, max_uses, used_count, expires_at)
       VALUES ('SAVE50', 'flat', 5000, true, NULL, 0, NULL)
       ON CONFLICT (code) DO UPDATE SET
         type = EXCLUDED.type,
         value = EXCLUDED.value,
         active = true,
         max_uses = NULL,
         expires_at = NULL`,
    );
    await this.pool.query(
      `UPDATE coupons SET active = false WHERE code = 'SAVE49'`,
    );
  }
}