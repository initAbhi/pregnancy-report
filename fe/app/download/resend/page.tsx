"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { MiniHeader } from "@/components/MiniHeader";
import { apiJson } from "@/lib/api";
import { STORE } from "@/lib/config";

export default function ResendPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canSubmit = useMemo(() => email.includes("@") && !busy, [email, busy]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await apiJson("/checkout/resend-link", {
        method: "POST",
        body: JSON.stringify({ email: email.trim() }),
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend link.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <MiniHeader />
      <main className="download-page">
        <div className="wrap download-wrap">
          <div className="download-card">
            <span className="eyebrow">LOST YOUR LINK?</span>
            <h1>
              We&apos;ll send it <em>right back.</em>
            </h1>
            <p>
              Enter the email you used at checkout. If a paid order exists, we&apos;ll send a fresh
              download link to that inbox.
            </p>
            {done ? (
              <p className="download-success">
                If we found a paid order for that email, a fresh link is on its way. Check spam too.
              </p>
            ) : (
              <form onSubmit={onSubmit}>
                <label htmlFor="resend-email">Email used at checkout</label>
                <input
                  id="resend-email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                {error ? <p className="checkout-error">{error}</p> : null}
                <button className="btn full" type="submit" disabled={!canSubmit}>
                  {busy ? "Sending…" : "Email me a fresh link"}
                </button>
              </form>
            )}
            <p className="fine">
              Still stuck? Write to{" "}
              <a href={`mailto:${STORE.supportEmail}`}>{STORE.supportEmail}</a> with your order
              number and we&apos;ll sort it out.
            </p>
            <Link className="mini-back" href="/">
              ← Back to the guide
            </Link>
          </div>
        </div>
      </main>
      <footer className="mini-footer">
        <div className="wrap">
          <p>© 2026 Healthy Pregnancy. Digital downloads. Educational content only.</p>
          <p>
            Sold by {STORE.seller} · {STORE.address}
          </p>
        </div>
      </footer>
    </>
  );
}
