import type { Metadata } from "next";
import Link from "next/link";
import { MiniHeader } from "@/components/MiniHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LegalNav } from "@/components/LegalNav";
import { MetaViewContent } from "@/components/MetaEvent";
import { PRODUCTS, STORE } from "@/lib/config";

export const metadata: Metadata = {
  title: "Pricing | Healthy Pregnancy",
  description:
    "Clear one-time pricing — single Pregnancy Nutrition Guide ₹199, or Complete Pregnancy Bundle ₹499. Instant PDF download, no subscription.",
};

export default function PricingPage() {
  return (
    <>
      <MetaViewContent />
      <MiniHeader />
      <main className="legal-page">
        <div className="legal-wrap">
          <div className="legal-hero">
            <span className="eyebrow">ONE-TIME DIGITAL PURCHASE</span>
            <h1>Pricing</h1>
            <p>
              Transparent pricing before you pay. No hidden fees, no subscription, no account
              required.
            </p>
          </div>
          <LegalNav active="pricing" />
          <div className="legal-card">
            <div className="legal-body">
              <p>
                <strong>Last updated:</strong> December 2026
              </p>

              {PRODUCTS.map((product) => (
                <div key={product.slug}>
                  <h2>{product.name}</h2>
                  <p>
                    <strong>Price:</strong> {product.priceLabel} (inclusive of applicable taxes as
                    shown at checkout)
                    <br />
                    <strong>Listed / compare-at price:</strong> {product.compareLabel}
                    <br />
                    <strong>Billing:</strong> One-time payment only — no recurring charge
                    <br />
                    <strong>Currency:</strong> INR (₹)
                    <br />
                    <strong>Payment methods:</strong> UPI, Visa, Mastercard, RuPay, net banking and
                    wallets via Razorpay
                    <br />
                    <strong>Download access:</strong> Lifetime access
                  </p>
                  <ul>
                    {product.features.map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>
                  <p style={{ marginTop: 16, marginBottom: 28 }}>
                    <Link className="btn" href={`/checkout?plan=${product.slug}`}>
                      Buy · {product.priceLabel}
                      <span className="arrow">→</span>
                    </Link>
                  </p>
                </div>
              ))}

              <h2>Delivery</h2>
              <p>
                These are <strong>digital products</strong>. After payment is confirmed, your secure
                download page opens immediately and we also email a backup link. There is no
                physical shipping and no delivery charge.
              </p>

              <h2>Refunds</h2>
              <p>
                See our{" "}
                <Link href="/refund-policy">cancellation &amp; refund policy</Link> for the 7-day
                access-issue window and how refunds are returned to the original payment method.
              </p>

              <h2>Important disclaimer</h2>
              <p>
                Educational content only — not a replacement for personalised medical advice,
                diagnosis or treatment. Always consult your doctor or dietitian about your individual
                needs. Sold by {STORE.seller}.
              </p>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter homeAnchors={false} />
    </>
  );
}
