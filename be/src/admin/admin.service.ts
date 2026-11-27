import { Injectable, NotFoundException } from '@nestjs/common';
import { DbService, type OrderRow } from '../db/db.service.js';

@Injectable()
export class AdminService {
  constructor(private readonly db: DbService) {}

  async stats() {
    const [sales, week, customers, pending] = await Promise.all([
      this.db.query<{
        paid_orders: string;
        revenue_paise: string;
      }>(
        `SELECT
           COUNT(*) FILTER (WHERE status = 'paid')::text AS paid_orders,
           COALESCE(SUM(amount_paise) FILTER (WHERE status = 'paid'), 0)::text AS revenue_paise
         FROM orders`,
      ),
      this.db.query<{ revenue_7d_paise: string }>(
        `SELECT COALESCE(SUM(amount_paise), 0)::text AS revenue_7d_paise
         FROM orders
         WHERE status = 'paid' AND paid_at >= NOW() - INTERVAL '7 days'`,
      ),
      this.db.query<{ count: string }>(
        `SELECT COUNT(DISTINCT email)::text AS count FROM orders WHERE status = 'paid'`,
      ),
      this.db.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM orders WHERE status = 'pending'`,
      ),
    ]);

    return {
      paid_orders: Number(sales.rows[0]?.paid_orders ?? 0),
      revenue_paise: Number(sales.rows[0]?.revenue_paise ?? 0),
      revenue_7d_paise: Number(week.rows[0]?.revenue_7d_paise ?? 0),
      customers: Number(customers.rows[0]?.count ?? 0),
      pending_orders: Number(pending.rows[0]?.count ?? 0),
    };
  }

  async listOrders(query: {
    status?: string;
    q?: string;
    limit?: number;
    offset?: number;
  }) {
    const limit = Math.min(Math.max(query.limit ?? 50, 1), 200);
    const offset = Math.max(query.offset ?? 0, 0);
    const q = query.q?.trim();

    if (q) {
      const like = `%${q}%`;
      const rows = await this.db.query<OrderRow>(
        `SELECT * FROM orders
         WHERE order_number ILIKE $3
            OR email ILIKE $3
            OR customer_name ILIKE $3
            OR COALESCE(phone, '') ILIKE $3
         ORDER BY created_at DESC
         LIMIT $1 OFFSET $2`,
        [limit, offset, like],
      );
      return { orders: rows.rows, limit, offset };
    }

    const rows = query.status
      ? await this.db.query<OrderRow>(
          `SELECT * FROM orders WHERE status = $3
           ORDER BY created_at DESC
           LIMIT $1 OFFSET $2`,
          [limit, offset, query.status],
        )
      : await this.db.query<OrderRow>(
          `SELECT * FROM orders
           ORDER BY created_at DESC
           LIMIT $1 OFFSET $2`,
          [limit, offset],
        );

    return { orders: rows.rows, limit, offset };
  }

  async getOrder(orderNumber: string) {
    const result = await this.db.query<OrderRow>(
      `SELECT * FROM orders WHERE order_number = $1`,
      [orderNumber],
    );
    const order = result.rows[0];
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async listCustomers() {
    const result = await this.db.query<{
      email: string;
      customer_name: string;
      orders_count: number;
      total_spent_paise: number;
      last_paid_at: Date | null;
    }>(
      `SELECT
         email,
         MAX(customer_name) AS customer_name,
         COUNT(*)::int AS orders_count,
         COALESCE(SUM(amount_paise) FILTER (WHERE status = 'paid'), 0)::int AS total_spent_paise,
         MAX(paid_at) FILTER (WHERE status = 'paid') AS last_paid_at
       FROM orders
       GROUP BY email
       ORDER BY last_paid_at DESC NULLS LAST`,
    );
    return { customers: result.rows };
  }
}