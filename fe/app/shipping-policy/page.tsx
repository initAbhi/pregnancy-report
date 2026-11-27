import type { Metadata } from "next";
import Link from "next/link";
import { MiniHeader } from "@/components/MiniHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LegalNav } from "@/components/LegalNav";

export const metadata: Metadata = {
  title: "Shipping & delivery policy | Healthy Pregnancy",
  description:
    "Digital delivery policy for the Pregnancy Nutrition Guide — instant PDF download, no physical shipping.",
};

export default function Page() {
  return (
    <>
      <MiniHeader />
      <main className="legal-page">
        <div className="legal-wrap">
          <div className="legal-hero">
            <span className="eyebrow">DIGITAL ONLY</span>
            <h1>Shipping &amp; delivery policy</h1>
            <p>
              This product is a digital PDF. There is no physical parcel, courier or postal shipping.
            </p>
          </div>
          <LegalNav active="shipping-policy" />
          <div className="legal-card">
            <div className="legal-body">
              <p>
                <strong>Last updated:</strong> November 2026
              </p>

              <h2>What we sell</h2>
              <p>
                Healthy Pregnancy sells the <strong>Pregnancy Nutrition Guide</strong> as a
                downloadable digital PDF ebook. We do not ship printed books, CDs or any physical
                goods.
              </p>

              <h2>Delivery method</h2>
              <ul>
                <li>
                  After successful payment, you are redirected to a secure download page on this
                  website.
                </li>
                <li>
                  A backup download link is also sent to the email address you enter at checkout.
                </li>
                <li>
                  Delivery is <strong>instant</strong> after payment confirmation — typically under
                  1 minute.
                </li>
                <li>
                  Shipping charges: <strong>Nil</strong>. There is no courier fee or COD.
                </li>
              </ul>

              <h2>Delivery timelines</h2>
              <p>
                Digital access is available immediately once Razorpay confirms payment. If the
                download page does not open or the email is delayed, use the{" "}
                <Link href="/download/resend">resend download link</Link> page or email{" "}
                <a href="mailto:ajay.yadav914086@gmail.com">ajay.yadav914086@gmail.com</a> with your
                order number (starts with <strong>HP-</strong>).
              </p>

              <h2>Download link validity</h2>
              <p>
                Download links remain active for <strong>30 days</strong> with up to{" "}
                <strong>5 downloads</strong>. Save the PDF to your device after purchase. If your
                link expires or you need another copy within the access window, contact us and we
                will help.
              </p>

              <h2>Service area</h2>
              <p>
                Because delivery is digital, we serve customers worldwide who can complete checkout
                in INR via Razorpay. No physical address is required for delivery.
              </p>

              <h2>Failed or delayed delivery</h2>
              <p>
                If payment succeeds but you cannot access the files, contact us within{" "}
                <strong>7 days of purchase</strong>. We will restore access or process a refund as
                described in our{" "}
                <Link href="/refund-policy">cancellation &amp; refund policy</Link>.
              </p>

              <h2>Seller contact</h2>
              <p>
                <strong>LibraryBase</strong>
                <br />
                Rambhau Mahalgi Chowk, Azad Nagar, Khemani Road, Ulhasnagar-2, Maharashtra 421002,
                India
                <br />
                Email:{" "}
                <a href="mailto:ajay.yadav914086@gmail.com">ajay.yadav914086@gmail.com</a>
                <br />
                Phone: <a href="tel:+919140860635">+91 9140860635</a>
              </p>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter homeAnchors={false} />
    </>
  );
}
