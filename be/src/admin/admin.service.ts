import { Injectable, NotFoundException } from '@nestjs/common';
import { DbService, type OrderRow } from '../db/db.service.js';
import { isTestOrder, TEST_ORDER_SQL } from './test-orders.js';

type Audience = 'real' | 'test' | 'all';

@Injectable()
export class AdminService {
  constructor(private readonly db: DbService) {}

  private audienceSql(audience: Audience) {
    if (audience === 'real') return `NOT ${TEST_ORDER_SQL}`;
    if (audience === 'test') return TEST_ORDER_SQL;
    return 'TRUE';
  }

  async stats(audience: Audience = 'real') {
    const where = this.audienceSql(audience);

    const [sales, week, today, customers, funnel, daily] = await Promise.all([
      this.db.query<{
        paid_orders: string;
        pending_orders: string;
        failed_orders: string;
        revenue_paise: string;
        avg_order_paise: string;
      }>(
        `SELECT
           COUNT(*) FILTER (WHERE status = 'paid')::text AS paid_orders,
           COUNT(*) FILTER (WHERE status = 'pending')::text AS pending_orders,
           COUNT(*) FILTER (WHERE status = 'failed')::text AS failed_orders,
           COALESCE(SUM(amount_paise) FILTER (WHERE status = 'paid'), 0)::text AS revenue_paise,
           COALESCE(AVG(amount_paise) FILTER (WHERE status = 'paid'), 0)::text AS avg_order_paise
         FROM orders
         WHERE ${where}`,
      ),
      this.db.query<{ revenue_7d_paise: string; paid_7d: string }>(
        `SELECT
           COALESCE(SUM(amount_paise) FILTER (WHERE status = 'paid'), 0)::text AS revenue_7d_paise,
           COUNT(*) FILTER (WHERE status = 'paid')::text AS paid_7d
         FROM orders
         WHERE ${where}
           AND COALESCE(paid_at, created_at) >= NOW() - INTERVAL '7 days'`,
      ),
      this.db.query<{ revenue_today_paise: string; paid_today: string }>(
        `SELECT
           COALESCE(SUM(amount_paise) FILTER (WHERE status = 'paid'), 0)::text AS revenue_today_paise,
           COUNT(*) FILTER (WHERE status = 'paid')::text AS paid_today
         FROM orders
         WHERE ${where}
           AND COALESCE(paid_at, created_at)::date = (NOW() AT TIME ZONE 'Asia/Kolkata')::date`,
      ),
      this.db.query<{ count: string }>(
        `SELECT COUNT(DISTINCT email)::text AS count
         FROM orders
         WHERE ${where} AND status = 'paid'`,
      ),
      this.db.query<{ status: string; count: string }>(
        `SELECT status, COUNT(*)::text AS count
         FROM orders
         WHERE ${where}
         GROUP BY status`,
      ),
      this.db.query<{ day: string; revenue_paise: string; paid_orders: string }>(
        `SELECT
           TO_CHAR(DATE_TRUNC('day', COALESCE(paid_at, created_at) AT TIME ZONE 'Asia/Kolkata'), 'YYYY-MM-DD') AS day,
           COALESCE(SUM(amount_paise) FILTER (WHERE status = 'paid'), 0)::text AS revenue_paise,
           COUNT(*) FILTER (WHERE status = 'paid')::text AS paid_orders
         FROM orders
         WHERE ${where}
           AND COALESCE(paid_at, created_at) >= NOW() - INTERVAL '14 days'
         GROUP BY 1
         ORDER BY 1 ASC`,
      ),
    ]);

    const funnelMap: Record<string, number> = {
      paid: 0,
      pending: 0,
      failed: 0,
    };
    for (const row of funnel.rows) {
      funnelMap[row.status] = Number(row.count);
    }

    const paid = Number(sales.rows[0]?.paid_orders ?? 0);
    const pending = Number(sales.rows[0]?.pending_orders ?? 0);
    const failed = Number(sales.rows[0]?.failed_orders ?? 0);
    const attempted = paid + pending + failed;
    const conversion_rate =
      attempted > 0 ? Math.round((paid / attempted) * 1000) / 10 : 0;

    return {
      audience,
      paid_orders: paid,
      pending_orders: pending,
      failed_orders: failed,
      revenue_paise: Number(sales.rows[0]?.revenue_paise ?? 0),
      avg_order_paise: Math.round(Number(sales.rows[0]?.avg_order_paise ?? 0)),
      revenue_7d_paise: Number(week.rows[0]?.revenue_7d_paise ?? 0),
      paid_7d: Number(week.rows[0]?.paid_7d ?? 0),
      revenue_today_paise: Number(today.rows[0]?.revenue_today_paise ?? 0),
      paid_today: Number(today.rows[0]?.paid_today ?? 0),
      customers: Number(customers.rows[0]?.count ?? 0),
      conversion_rate,
      funnel: funnelMap,
      revenue_by_day: daily.rows.map((d) => ({
        day: d.day,
        revenue_paise: Number(d.revenue_paise),
        paid_orders: Number(d.paid_orders),
      })),
    };
  }

  async listOrders(query: {
    status?: string;
    q?: string;
    audience?: Audience;
    limit?: number;
    offset?: number;
  }) {
    const limit = Math.min(Math.max(query.limit ?? 50, 1), 200);
    const offset = Math.max(query.offset ?? 0, 0);
    const q = query.q?.trim();
    const audience = query.audience ?? 'all';
    const audienceClause = this.audienceSql(audience);

    const params: unknown[] = [limit, offset];
    const filters: string[] = [audienceClause];

    if (query.status) {
      params.push(query.status);
      filters.push(`status = $${params.length}`);
    }

    if (q) {
      params.push(`%${q}%`);
      const i = params.length;
      filters.push(
        `(order_number ILIKE $${i} OR email ILIKE $${i} OR customer_name ILIKE $${i} OR COALESCE(phone, '') ILIKE $${i})`,
      );
    }

    const rows = await this.db.query<OrderRow>(
      `SELECT * FROM orders
       WHERE ${filters.join(' AND ')}
       ORDER BY created_at DESC
       LIMIT $1 OFFSET $2`,
      params,
    );

    return {
      orders: rows.rows.map((o) => ({
        ...o,
        is_test: isTestOrder(o),
      })),
      limit,
      offset,
      audience,
    };
  }

  async getOrder(orderNumber: string) {
    const result = await this.db.query<OrderRow>(
      `SELECT * FROM orders WHERE order_number = $1`,
      [orderNumber],
    );
    const order = result.rows[0];
    if (!order) throw new NotFoundException('Order not found');
    return { ...order, is_test: isTestOrder(order) };
  }

  async listCustomers(audience: Audience = 'real') {
    const where = this.audienceSql(audience);
    const result = await this.db.query<{
      email: string;
      customer_name: string;
      orders_count: number;
      paid_orders: number;
      total_spent_paise: number;
      last_order_at: Date | null;
      last_paid_at: Date | null;
    }>(
      `SELECT
         email,
         MAX(customer_name) AS customer_name,
         COUNT(*)::int AS orders_count,
         COUNT(*) FILTER (WHERE status = 'paid')::int AS paid_orders,
         COALESCE(SUM(amount_paise) FILTER (WHERE status = 'paid'), 0)::int AS total_spent_paise,
         MAX(created_at) AS last_order_at,
         MAX(paid_at) FILTER (WHERE status = 'paid') AS last_paid_at
       FROM orders
       WHERE ${where}
       GROUP BY email
       ORDER BY last_paid_at DESC NULLS LAST, last_order_at DESC`,
    );

    return {
      audience,
      customers: result.rows.map((c) => ({
        ...c,
        is_test: isTestOrder(c),
      })),
    };
  }
}
