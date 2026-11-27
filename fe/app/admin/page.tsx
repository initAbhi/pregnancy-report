"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { apiUrl } from "@/lib/api";

type Stats = {
  paid_orders: number;
  pending_orders: number;
  revenue_paise: number;
  revenue_7d_paise: number;
  customers: number;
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
};

function authHeader(user: string, pass: string) {
  return "Basic " + btoa(`${user}:${pass}`);
}

function inr(paise: number) {
  return `₹${(paise / 100).toLocaleString("en-IN")}`;
}

export default function AdminPage() {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [authed, setAuthed] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [q, setQ] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<"sales" | "orders" | "customers">("sales");
  const [customers, setCustomers] = useState<
    {
      email: string;
      customer_name: string;
      orders_count: number;
      total_spent_paise: number;
    }[]
  >([]);

  async function load(u = user, p = pass) {
    const headers = { Authorization: authHeader(u, p), Accept: "application/json" };
    const [sRes, oRes, cRes] = await Promise.all([
      fetch(apiUrl("/admin/stats"), { headers, cache: "no-store" }),
      fetch(apiUrl(`/admin/orders?q=${encodeURIComponent(q)}`), { headers, cache: "no-store" }),
      fetch(apiUrl("/admin/customers"), { headers, cache: "no-store" }),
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
    try {
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
      setAuthed(false);
    }
  }

  if (!authed) {
    return (
      <main className="admin-shell">
        <form className="admin-login" onSubmit={onLogin}>
          <h1>Admin</h1>
          <p>Healthy Pregnancy sales desk</p>
          <label>
            Username
            <input value={user} onChange={(e) => setUser(e.target.value)} autoComplete="username" />
          </label>
          <label>
            Password
            <input
              type="password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              autoComplete="current-password"
            />
          </label>
          {error ? <p className="admin-error">{error}</p> : null}
          <button type="submit">Sign in</button>
          <Link href="/">← Storefront</Link>
        </form>
      </main>
    );
  }

  return (
    <main className="admin-shell">
      <header className="admin-top">
        <div>
          <strong>Healthy Pregnancy Admin</strong>
          <span>Sales · Orders · Customers</span>
        </div>
        <div className="admin-tabs">
          <button type="button" className={tab === "sales" ? "active" : ""} onClick={() => setTab("sales")}>
            Sales
          </button>
          <button type="button" className={tab === "orders" ? "active" : ""} onClick={() => setTab("orders")}>
            Orders
          </button>
          <button
            type="button"
            className={tab === "customers" ? "active" : ""}
            onClick={() => setTab("customers")}
          >
            Customers
          </button>
          <button
            type="button"
            onClick={() => {
              sessionStorage.removeItem("hp_admin");
              setAuthed(false);
            }}
          >
            Log out
          </button>
        </div>
      </header>

      {tab === "sales" && stats ? (
        <section className="admin-grid">
          <article>
            <small>Paid orders</small>
            <b>{stats.paid_orders}</b>
          </article>
          <article>
            <small>Revenue</small>
            <b>{inr(stats.revenue_paise)}</b>
          </article>
          <article>
            <small>Last 7 days</small>
            <b>{inr(stats.revenue_7d_paise)}</b>
          </article>
          <article>
            <small>Customers</small>
            <b>{stats.customers}</b>
          </article>
          <article>
            <small>Pending</small>
            <b>{stats.pending_orders}</b>
          </article>
        </section>
      ) : null}

      {tab === "orders" ? (
        <section className="admin-table-wrap">
          <form
            className="admin-search"
            onSubmit={(e) => {
              e.preventDefault();
              void load();
            }}
          >
            <input
              placeholder="Search order / email / name"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <button type="submit">Search</button>
          </form>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Paid</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.order_number}>
                  <td>{o.order_number}</td>
                  <td>
                    <div>{o.customer_name}</div>
                    <small>{o.email}</small>
                  </td>
                  <td>{inr(o.amount_paise)}</td>
                  <td>
                    <span className={`pill ${o.status}`}>{o.status}</span>
                  </td>
                  <td>{o.paid_at ? new Date(o.paid_at).toLocaleString("en-IN") : "—"}</td>
                </tr>
              ))}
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
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.email}>
                  <td>{c.customer_name}</td>
                  <td>{c.email}</td>
                  <td>{c.orders_count}</td>
                  <td>{inr(c.total_spent_paise)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : null}
    </main>
  );
}
