import type { Metadata } from "next";
import Link from "next/link";
import { MiniHeader } from "@/components/MiniHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LegalNav } from "@/components/LegalNav";
import { MetaViewContent } from "@/components/MetaEvent";
import { STORE } from "@/lib/config";

export const metadata: Metadata = {
  title: "Pricing | Healthy Pregnancy",
  description:
    "Clear one-time pricing for the Pregnancy Nutrition Guide — ₹99 digital PDF, instant download, no subscription.",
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
                <strong>Last updated:</strong> November 2026
              </p>

              <h2>{STORE.productName}</h2>
              <p>
                <strong>Price:</strong> {STORE.priceLabel} (inclusive of applicable taxes as shown at
                checkout)
                <br />
                <strong>Listed / compare-at price:</strong> {STORE.compareLabel}
                <br />
                <strong>Billing:</strong> One-time payment only — no recurring charge
                <br />
                <strong>Currency:</strong> INR (₹)
                <br />
                <strong>Payment methods:</strong> UPI, Visa, Mastercard, RuPay, net banking and
                wallets via Razorpay
              </p>

              <h2>What you get</h2>
              <ul>
                <li>140-page illustrated PDF guide</li>
                <li>40 weekly chapters (week 1 to week 40)</li>
                <li>Trimester-by-trimester nutrition guidance</li>
                <li>Simple Indian meal ideas and food lists</li>
                <li>Week-by-week baby development notes</li>
                <li>Appointment, symptom and preparation checklists</li>
                <li>Birth preparation and postpartum basics</li>
                <li>Printable planning pages</li>
                <li>Instant download after successful payment</li>
                <li>Read on phone, tablet or computer</li>
              </ul>

              <h2>Delivery</h2>
              <p>
                This is a <strong>digital product</strong>. After payment is confirmed, your secure
                download page opens immediately and we also email a backup link. The link stays
                active for <strong>30 days</strong> and allows up to <strong>5 downloads</strong>.
                There is no physical shipping and no delivery charge.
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
                needs.
              </p>

              <p style={{ marginTop: 28 }}>
                <Link className="btn" href="/checkout?plan=pregnancy-nutrition-guide">
                  Get the guide · {STORE.priceLabel}
                  <span className="arrow">→</span>
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter homeAnchors={false} />
    </>
  );
}
