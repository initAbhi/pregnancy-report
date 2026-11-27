import type { Metadata } from "next";
import { MiniHeader } from "@/components/MiniHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LegalNav } from "@/components/LegalNav";

export const metadata: Metadata = {
  title: "Refund policy | Healthy Pregnancy",
};

export default function Page() {
  return (
    <>
      <MiniHeader />
      <main className="legal-page">
  <div className="legal-wrap">
    <div className="legal-hero">
      <span className="eyebrow">
        FAIR AND SIMPLE
      </span>
      <h1>
        Refund policy
      </h1>
      <p>
        Digital delivery should feel effortless. If something goes wrong, we will make it right.
      </p>
    </div>
    <LegalNav active="refund-policy" />
    <div className="legal-card">
      <div className="legal-body">
        <p>
          <strong>
            Last updated:
          </strong>
          November 2026
        </p>
        <h2>
          The short version
        </h2>
        <p>
          If you cannot access or download the files you paid for, write to us within <strong>7 days of purchase</strong> and we will help you fix it or refund the order. Because the guide is delivered instantly as a digital PDF, we generally cannot refund a purchase once the files have been successfully downloaded, except where the law requires it.
        </p>
        <h2>
          Cancellation
        </h2>
        <p>
          You may cancel before payment is completed by closing the checkout. After a successful payment, the product is delivered digitally within seconds. There is no ongoing subscription to cancel. If you need to cancel an unfulfilled or failed order, email us with your Razorpay payment ID and we will resolve it within 1–2 business days.
        </p>
        <h2>
          Delivery timeline
        </h2>
        <p>
          Digital delivery is immediate after payment confirmation (usually under 1 minute). A backup download link is also emailed. Links remain active for 30 days with up to 5 downloads. If delivery fails, contact us within 7 days of purchase.
        </p>
        <h2>
          When we will refund
        </h2>
        <ul>
          <li>
            You were charged but never received a working download link.
          </li>
          <li>
            The files are broken, incomplete or not the product you purchased, and we cannot replace them.
          </li>
          <li>
            You were charged twice for the same order.
          </li>
          <li>
            You accidentally bought the wrong product and have not downloaded the files — contact us quickly and we may be able to swap or refund at our discretion.
          </li>
          <li>
            Applicable consumer law entitles you to a refund.
          </li>
        </ul>
        <h2>
          When we cannot refund
        </h2>
        <ul>
          <li>
            You changed your mind after downloading the files.
          </li>
          <li>
            You expected printed books or different content that was clearly described on the product page.
          </li>
          <li>
            The content did not match your personal medical needs — the guide is general education and not a substitute for advice from your doctor or dietitian.
          </li>
          <li>
            You shared the download link or files and the access limit was used up.
          </li>
        </ul>
        <h2>
          How to request a refund
        </h2>
        <p>
          Email
          <a href="mailto:ajay.yadav914086@gmail.com">
            ajay.yadav914086@gmail.com
          </a>
          with:
        </p>
        <ul>
          <li>
            Your order number, starting with
            <strong>
              HP-
            </strong>
            .
          </li>
          <li>
            The email address used at checkout.
          </li>
          <li>
            A short description of the problem, and a screenshot if helpful.
          </li>
        </ul>
        <p>
          We try to respond within <strong>1–2 business days</strong>. Most access issues can be solved quickly by sending a fresh download link. If we approve a refund, we will initiate it through Razorpay to the <strong>original payment method</strong> within <strong>3–5 business days</strong> of approval. Your bank or UPI app usually shows the credit in an additional <strong>5–7 business days</strong>.
        </p>
        <p>
          Please include your Razorpay payment ID (from the payment confirmation email/SMS) along with your <strong>HP-</strong> order number when writing to us.
        </p>
        <h2>
          Duplicate or failed payments
        </h2>
        <p>
          If your bank shows a debit but the order was not confirmed, do not pay again. Send us the order number and Razorpay payment reference. We will check the status and either activate the order or arrange a refund. Failed payments that were only authorised, not captured, usually drop off your statement automatically.
        </p>
        <h2>
          Chargebacks
        </h2>
        <p>
          Please contact us before raising a chargeback with your bank. We can usually resolve delivery issues much faster. If a chargeback is raised, we may pause download access while the payment provider investigates.
        </p>
        <h2>
          Your statutory rights
        </h2>
        <p>
          Nothing in this policy limits rights you may have under applicable consumer protection law. If you believe you are entitled to a remedy that is not described here, write to us and we will review it in good faith.
        </p>
        <div className="legal-note">
          Seller:
          LibraryBase
          ·
          Rambhau Mahalgi Chowk, Azad Nagar, Khemani Road, Ulhasnagar-2, Maharashtra 421002, India
          ·
          ajay.yadav914086@gmail.com
          · +91 9140860635
          . Grievance officer:
          Ajay Yadav
          ·
          ajay.yadav914086@gmail.com
          .
        </div>
        <p>
          Still need help? Visit the
          <a href="/download/resend">
            resend page
          </a>
          or
          <a href="/contact">
            contact us
          </a>
          .
        </p>
      </div>
    </div>
  </div>
</main>
      <SiteFooter homeAnchors={false} />
    </>
  );
}
