"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { MiniHeader } from "@/components/MiniHeader";
import { apiJson, apiUrl } from "@/lib/api";
import { STORE } from "@/lib/config";
import { trackPurchase } from "@/lib/meta-pixel";

type Meta = {
  order_number: string;
  customer_name: string;
  product_name: string;
  expires_at: string | null;
  download_count: number;
  download_limit: number;
  downloads_remaining: number;
  expired: boolean;
};

export default function DownloadPage() {
  const params = useParams<{ token: string }>();
  const token = params.token;
  const [meta, setMeta] = useState<Meta | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await apiJson<Meta>(`/download/${encodeURIComponent(token)}`);
        if (!cancelled) {
          setMeta(data);
          if (!data.expired && data.order_number) {
            trackPurchase({
              orderNumber: data.order_number,
              amountPaise: STORE.pricePaise,
            });
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "This download link is not valid.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const invalid = Boolean(error) || Boolean(meta?.expired) || (meta != null && meta.downloads_remaining <= 0);

  return (
    <>
      <MiniHeader />
      <main className="download-page">
        <div className="wrap download-wrap">
          <div className="download-card">
            {loading ? (
              <p>Loading your download…</p>
            ) : invalid ? (
              <>
                <h1>We couldn&apos;t open this link.</h1>
                <p>
                  This download link is not valid or has expired. Request a fresh link below and we
                  will email it to you.
                </p>
                <div className="download-actions">
                  <Link className="btn" href="/download/resend">
                    Email me a fresh link
                  </Link>
                  <Link className="btn secondary" href="/contact">
                    Contact support
                  </Link>
                </div>
              </>
            ) : (
              <>
                <span className="eyebrow">YOUR DOWNLOAD IS READY</span>
                <h1>
                  Thank you, <em>{meta?.customer_name?.split(" ")[0] || "friend"}.</em>
                </h1>
                <p>
                  Order <strong>{meta?.order_number}</strong> · {meta?.product_name}
                </p>
                <p className="fine">
                  {meta?.downloads_remaining} of {meta?.download_limit} downloads left
                  {meta?.expires_at
                    ? ` · link valid until ${new Date(meta.expires_at).toLocaleDateString("en-IN")}`
                    : ""}
                </p>
                <a className="btn full" href={apiUrl(`/download/${encodeURIComponent(token)}/file`)}>
                  Download PDF
                  <span className="arrow">↓</span>
                </a>
                <div className="download-review">
                  <div>
                    <strong>Keep this page</strong>
                    <p>You can also request a fresh link anytime if you lose access.</p>
                  </div>
                  <Link className="btn secondary" href="/download/resend">
                    Email me a fresh link
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
      <footer className="mini-footer">
        <div className="wrap">
          <p>© 2026 Healthy Pregnancy. Digital downloads. Educational content only.</p>
          <p>
            Sold by {STORE.seller} · {STORE.address}
          </p>
          <div className="foot-links">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/refund-policy">Refund policy</Link>
            <Link href="/contact">Contact</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
