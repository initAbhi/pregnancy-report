import type { Metadata } from "next";
import Link from "next/link";
import { MiniHeader } from "@/components/MiniHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LegalNav } from "@/components/LegalNav";
import { STORE } from "@/lib/config";

export const metadata: Metadata = {
  title: "About us | Healthy Pregnancy",
  description:
    "About TrustExpertz / Healthy Pregnancy — who we are, what we sell, and how we support customers.",
};

export default function AboutPage() {
  return (
    <>
      <MiniHeader />
      <main className="legal-page">
        <div className="legal-wrap">
          <div className="legal-hero">
            <span className="eyebrow">WHO WE ARE</span>
            <h1>About us</h1>
            <p>
              Healthy Pregnancy is a small digital store selling practical, educational pregnancy
              nutrition guides for Indian households.
            </p>
          </div>
          <LegalNav active="about" />
          <div className="legal-card">
            <div className="legal-body">
              <p>
                <strong>Last updated:</strong> November 2026
              </p>

              <h2>Our business</h2>
              <p>
                Healthy Pregnancy is operated by <strong>TrustExpertz</strong>, operated from India,
                Maharashtra, India. We create and sell digital educational products — currently the{" "}
                <strong>Pregnancy Nutrition Guide</strong>, a 140-page illustrated PDF covering
                week-by-week nutrition, Indian meal ideas, checklists, and postpartum basics.
              </p>

              <h2>What we sell</h2>
              <ul>
                <li>
                  Digital PDF ebook only — no physical shipping and no subscription.
                </li>
                <li>
                  One-time purchase priced clearly on our{" "}
                  <Link href="/pricing">pricing page</Link> (single guide from {STORE.priceLabel}, or the complete bundle).
                </li>
                <li>
                  Instant delivery after successful payment via a secure download page and email
                  backup link.
                </li>
                <li>
                  Educational content only — not medical advice, diagnosis or treatment.
                </li>
              </ul>

              <h2>How payments work</h2>
              <p>
                Payments are processed securely by <strong>Razorpay</strong> (UPI, cards, net
                banking and wallets). We do not store your card or bank details on our servers. After
                payment is confirmed you can download your guide immediately. No account login is
                required to complete a purchase.
              </p>

              <h2>Customer support</h2>
              <p>
                A real person replies Monday to Saturday, 10am–6pm IST. For download help, refunds or
                order questions, email{" "}
                <a href="mailto:support@trustexpertz.com">support@trustexpertz.com</a> at <a href="mailto:support@trustexpertz.com">support@trustexpertz.com</a>. Order numbers start with{" "}
                <strong>HP-</strong>.
              </p>

              <h2>Legal &amp; policies</h2>
              <ul>
                <li>
                  <Link href="/terms">Terms of use</Link>
                </li>
                <li>
                  <Link href="/privacy">Privacy policy</Link>
                </li>
                <li>
                  <Link href="/refund-policy">Cancellation &amp; refund policy</Link>
                </li>
                <li>
                  <Link href="/contact">Contact us</Link>
                </li>
              </ul>

              <h2>Registered / seller details</h2>
              <p>
                <strong>TrustExpertz</strong>
                <br />
                Rambhau Mahalgi Chowk, Azad Nagar, Khemani Road,
                <br />
                India
                <br />
                Email:{" "}
                <a href="mailto:support@trustexpertz.com">support@trustexpertz.com</a>
                <br />
                Email: <a href="mailto:support@trustexpertz.com">support@trustexpertz.com</a>
                <br />
                Grievance officer: TrustExpertz Support ·{" "}
                <a href="mailto:support@trustexpertz.com">support@trustexpertz.com</a>
              </p>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter homeAnchors={false} />
    </>
  );
}
