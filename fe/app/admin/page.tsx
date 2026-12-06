"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { apiUrl } from "@/lib/api";

type Audience = "real" | "test" | "all";
type Tab = "dashboard" | "orders" | "customers";

type Stats = {
  audience: Audience;
  paid_orders: number;
  pending_orders: number;
  failed_orders: number;
  revenue_paise: number;
  avg_order_paise: number;
  revenue_7d_paise: number;
  paid_7d: number;
  revenue_today_paise: number;
  paid_today: number;
  customers: number;
  conversion_rate: number;
  funnel: { paid: number; pending: number; failed: number };
  revenue_by_day: { day: string; revenue_paise: number; paid_orders: number }[];
};

type OrderRow = {
  order_number: string;
  customer_name: string;
  email: string;
  phone: string | null;
  amount_paise: number;
  status: string;
  paid_at: string | null;
  created_at: string;
  updated_at?: string;
  is_test?: boolean;
};

type CustomerRow = {
  email: string;
  customer_name: string;
  orders_count: number;
  paid_orders?: number;
  total_spent_paise: number;
  last_order_at?: string | null;
  last_paid_at?: string | null;
  is_test?: boolean;
};

function authHeader(user: string, pass: string) {
  return "Basic " + btoa(`${user}:${pass}`);
}

function inr(paise: number) {
  return `₹${(paise / 100).toLocaleString("en-IN")}`;
}

function fmtWhen(iso: string | null | undefined) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

function orderTime(o: OrderRow) {
  if (o.status === "paid" && o.paid_at) return { label: "Paid", at: o.paid_at };
  if (o.status === "failed") return { label: "Failed", at: o.updated_at || o.created_at };
  return { label: "Created", at: o.created_at };
}

export default function AdminPage() {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [authed, setAuthed] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [audience, setAudience] = useState<Audience>("real");
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("dashboard");
  const [busy, setBusy] = useState(false);

  async function load(u = user, p = pass, nextAudience = audience, nextQ = q, nextStatus = statusFilter) {
    const headers = { Authorization: authHeader(u, p), Accept: "application/json" };
    const orderParams = new URLSearchParams();
    orderParams.set("audience", nextAudience);
    if (nextQ.trim()) orderParams.set("q", nextQ.trim());
    if (nextStatus) orderParams.set("status", nextStatus);

    // Revenue/dashboard never mixes test into "real" numbers.
    const statsQuery = nextAudience === "test" ? "test" : "real";

    const [sRes, oRes, cRes] = await Promise.all([
      fetch(apiUrl(`/admin/stats?audience=${statsQuery}`), { headers, cache: "no-store" }),
      fetch(apiUrl(`/admin/orders?${orderParams.toString()}`), { headers, cache: "no-store" }),
      fetch(apiUrl(`/admin/customers?audience=${nextAudience}`), {
        headers,
        cache: "no-store",
      }),
    ]);

    if (!sRes.ok || !oRes.ok || !cRes.ok) {
      throw new Error("Login failed or admin API unavailable.");
    }
    setStats(await sRes.json());
    const oJson = await oRes.json();
    setOrders(Array.isArray(oJson.orders) ? oJson.orders : []);
    const cJson = await cRes.json();
    setCustomers(Array.isArray(cJson.customers) ? cJson.customers : []);
    setAuthed(true);
    sessionStorage.setItem("hp_admin", JSON.stringify({ u, p }));
  }

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("hp_admin");
      if (!raw) return;
      const { u, p } = JSON.parse(raw);
      setUser(u);
      setPass(p);
      void load(u, p).catch(() => sessionStorage.removeItem("hp_admin"));
    } catch {
      /* ignore */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onLogin(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
      setAuthed(false);
    } finally {
      setBusy(false);
    }
  }

  async function refresh(next?: Partial<{ audience: Audience; q: string; status: string }>) {
    const a = next?.audience ?? audience;
    const qq = next?.q ?? q;
    const st = next?.status ?? statusFilter;
    if (next?.audience) setAudience(a);
    if (next?.status !== undefined) setStatusFilter(st);
    setBusy(true);
    setError(null);
    try {
      await load(user, pass, a, qq, st);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not refresh");
    } finally {
      setBusy(false);
    }
  }

  const chartDays = useMemo(() => {
    const byDay = new Map(
      (stats?.revenue_by_day ?? []).map((d) => [d.day, d] as const),
    );
    const days: { day: string; revenue_paise: number; paid_orders: number }[] = [];
    const now = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 86400000);
      const key = d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
      const hit = byDay.get(key);
      days.push({
        day: key,
        revenue_paise: hit?.revenue_paise ?? 0,
        paid_orders: hit?.paid_orders ?? 0,
      });
    }
    return days;
  }, [stats]);

  const maxDayRevenue = useMemo(() => {
    return Math.max(1, ...chartDays.map((d) => d.revenue_paise));
  }, [chartDays]);

  const funnelTotal = useMemo(() => {
    if (!stats) return 1;
    return Math.max(1, stats.funnel.paid + stats.funnel.pending + stats.funnel.failed);
  }, [stats]);

  if (!authed) {
    return (
      <main className="admin-shell">
        <form
          className="admin-login"
          method="post"
          action="/admin"
          autoComplete="on"
          onSubmit={onLogin}
        >
          <h1>Admin</h1>
          <p>Healthy Pregnancy sales desk</p>
          <label htmlFor="admin-username">Username</label>
          <input
            id="admin-username"
            name="username"
            type="text"
            value={user}
            onChange={(e) => setUser(e.target.value)}
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            required
          />
          <label htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            name="password"
            type="password"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            autoComplete="current-password"
            required
          />
          {error ? <p className="admin-error">{error}</p> : null}
          <button type="submit" name="login" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
          <Link href="/">← Storefront</Link>
        </form>
      </main>
    );
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <strong>Healthy Pregnancy</strong>
          <span>Admin</span>
        </div>
        <nav className="admin-nav">
          <button
            type="button"
            className={tab === "dashboard" ? "active" : ""}
            onClick={() => setTab("dashboard")}
          >
            Dashboard
          </button>
          <button
            type="button"
            className={tab === "orders" ? "active" : ""}
            onClick={() => setTab("orders")}
          >
            Orders
          </button>
          <button
            type="button"
            className={tab === "customers" ? "active" : ""}
            onClick={() => setTab("customers")}
          >
            Customers
          </button>
        </nav>
        <div className="admin-sidebar-foot">
          <button
            type="button"
            className="admin-logout"
            onClick={() => {
              sessionStorage.removeItem("hp_admin");
              setAuthed(false);
            }}
          >
            Log out
          </button>
          <Link href="/">View store</Link>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-main-head">
          <div>
            <h1>
              {tab === "dashboard" ? "Dashboard" : tab === "orders" ? "Orders" : "Customers"}
            </h1>
            <p>
              {audience === "real"
                ? "Showing real customers only — test orders excluded from revenue"
                : audience === "test"
                  ? "Showing test / internal orders only"
                  : "Showing all orders (test + real)"}
            </p>
          </div>
          <div className="admin-toolbar">
            <div className="admin-seg" role="group" aria-label="Audience filter">
              {(
                [
                  ["real", "Real only"],
                  ["all", "All"],
                  ["test", "Test only"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={audience === value ? "active" : ""}
                  onClick={() => void refresh({ audience: value })}
                >
                  {label}
                </button>
              ))}
            </div>
            <button type="button" className="admin-refresh" disabled={busy} onClick={() => void refresh()}>
              {busy ? "Refreshing…" : "Refresh"}
            </button>
          </div>
        </header>

        {error ? <p className="admin-error banner">{error}</p> : null}

        {tab === "dashboard" && stats ? (
          <section className="admin-dash">
            <div className="admin-kpi-grid">
              <article>
                <small>Revenue (real)</small>
                <b>{inr(stats.revenue_paise)}</b>
                <span>All-time paid</span>
              </article>
              <article>
                <small>Today</small>
                <b>{inr(stats.revenue_today_paise)}</b>
                <span>{stats.paid_today} paid order{stats.paid_today === 1 ? "" : "s"}</span>
              </article>
              <article>
                <small>Last 7 days</small>
                <b>{inr(stats.revenue_7d_paise)}</b>
                <span>{stats.paid_7d} paid</span>
              </article>
              <article>
                <small>Paid orders</small>
                <b>{stats.paid_orders}</b>
                <span>Avg {inr(stats.avg_order_paise)}</span>
              </article>
              <article>
                <small>Customers</small>
                <b>{stats.customers}</b>
                <span>Unique paid buyers</span>
              </article>
              <article>
                <small>Conversion</small>
                <b>{stats.conversion_rate}%</b>
                <span>
                  {stats.paid_orders} paid / {stats.paid_orders + stats.pending_orders + stats.failed_orders}{" "}
                  attempts
                </span>
              </article>
            </div>

            <div className="admin-panels">
              <div className="admin-panel">
                <div className="admin-panel-head">
                  <h2>Checkout funnel</h2>
                  <span>Attempt outcomes</span>
                </div>
                <div className="admin-funnel">
                  {(
                    [
                      ["paid", "Paid", stats.funnel.paid],
                      ["pending", "Pending", stats.funnel.pending],
                      ["failed", "Failed", stats.funnel.failed],
                    ] as const
                  ).map(([key, label, count]) => (
                    <div key={key} className="admin-funnel-row">
                      <div className="admin-funnel-label">
                        <span className={`pill ${key}`}>{label}</span>
                        <b>{count}</b>
                      </div>
                      <div className="admin-bar">
                        <i
                          style={{ width: count > 0 ? `${Math.max(6, (count / funnelTotal) * 100)}%` : "0%" }}
                          className={key}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="admin-panel">
                <div className="admin-panel-head">
                  <h2>Revenue · 14 days</h2>
                  <span>Paid only</span>
                </div>
                <div className="admin-chart">
                  <div className="admin-bars" role="img" aria-label="Daily paid revenue for the last 14 days">
                    {chartDays.map((d) => {
                      const pct = d.revenue_paise > 0
                        ? Math.max(12, Math.round((d.revenue_paise / maxDayRevenue) * 100))
                        : 0;
                      return (
                        <div key={d.day} className={`admin-day${d.revenue_paise > 0 ? " has-value" : ""}`}>
                          <span className="admin-day-val">
                            {d.revenue_paise > 0 ? inr(d.revenue_paise) : ""}
                          </span>
                          <div className="admin-day-bar-wrap">
                            <div
                              className="admin-day-bar"
                              style={{ height: `${pct}%` }}
                              title={`${d.day}: ${inr(d.revenue_paise)} · ${d.paid_orders} paid`}
                            />
                          </div>
                          <small>{d.day.slice(8)}/{d.day.slice(5, 7)}</small>
                        </div>
                      );
                    })}
                  </div>
                  {!chartDays.some((d) => d.revenue_paise > 0) ? (
                    <p className="admin-empty chart">No paid revenue in the last 14 days.</p>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="admin-note">
              Test / internal checkouts (Abhi, Sushil, Deploy Verify, Smoke Test, etc.) are excluded from
              these numbers when “Real only” is selected.
            </div>
          </section>
        ) : null}

        {tab === "orders" ? (
          <section className="admin-table-wrap">
            <form
              className="admin-search"
              onSubmit={(e) => {
                e.preventDefault();
                void refresh();
              }}
            >
              <input
                placeholder="Search order / email / name"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              <select
                value={statusFilter}
                onChange={(e) => void refresh({ status: e.target.value })}
                aria-label="Status filter"
              >
                <option value="">All statuses</option>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
              </select>
              <button type="submit">Search</button>
            </form>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="admin-empty-cell">
                      No orders for this filter.
                    </td>
                  </tr>
                ) : (
                  orders.map((o) => {
                    const t = orderTime(o);
                    return (
                      <tr key={o.order_number} className={o.is_test ? "is-test" : undefined}>
                        <td>
                          <div className="admin-order-id">
                            {o.is_test ? <span className="pill test">TEST</span> : null}
                            <span>{o.order_number}</span>
                          </div>
                        </td>
                        <td>
                          <div>{o.customer_name}</div>
                          <small>{o.email}</small>
                        </td>
                        <td>{inr(o.amount_paise)}</td>
                        <td>
                          <span className={`pill ${o.status}`}>{o.status}</span>
                        </td>
                        <td>
                          <div className="admin-time">
                            <small>{t.label}</small>
                            <span>{fmtWhen(t.at)}</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </section>
        ) : null}

        {tab === "customers" ? (
          <section className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Orders</th>
                  <th>Spent</th>
                  <th>Last activity</th>
                </tr>
              </thead>
              <tbody>
                {customers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="admin-empty-cell">
                      No customers for this filter.
                    </td>
                  </tr>
                ) : (
                  customers.map((c) => (
                    <tr key={c.email} className={c.is_test ? "is-test" : undefined}>
                      <td>
                        <div className="admin-order-id">
                          {c.is_test ? <span className="pill test">TEST</span> : null}
                          <span>{c.customer_name}</span>
                        </div>
                      </td>
                      <td>{c.email}</td>
                      <td>
                        {c.orders_count}
                        {typeof c.paid_orders === "number" ? (
                          <small> · {c.paid_orders} paid</small>
                        ) : null}
                      </td>
                      <td>{inr(c.total_spent_paise)}</td>
                      <td>{fmtWhen(c.last_paid_at || c.last_order_at || null)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </section>
        ) : null}
      </main>
    </div>
  );
}
