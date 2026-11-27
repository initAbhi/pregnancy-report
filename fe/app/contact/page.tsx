import type { Metadata } from "next";
import { MiniHeader } from "@/components/MiniHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LegalNav } from "@/components/LegalNav";

export const metadata: Metadata = {
  title: "Contact us | Healthy Pregnancy",
};

export default function Page() {
  return (
    <>
      <MiniHeader />
      <main className="legal-page">
  <div className="legal-wrap">
    <div className="legal-hero">
      <span className="eyebrow">
        WE'RE HERE
      </span>
      <h1>
        Say hello, or ask for a hand.
      </h1>
      <p>
        A real person reads every message. Tell us your order number if you have one, and we&apos;ll get you sorted.
      </p>
    </div>
    <LegalNav active="contact" />
    <div className="legal-card">
      <div className="legal-body">
        <h2>
          Email us
        </h2>
        <p>
          The quickest way to reach us is
          <a href="mailto:ajay.yadav914086@gmail.com">
            ajay.yadav914086@gmail.com
          </a>
          . We usually reply within 1–2 business days. For download issues, include your order number (it starts with
          <strong>
            HP-
          </strong>
          ) and we can send a fresh link.
        </p>
        <h2>
          Call or WhatsApp
        </h2>
        <p>
          <a href="tel:+919140860635">
            +91 9140860635
          </a>
          . Please avoid sharing payment details over the phone.
        </p>
        <h2>
          Common requests
        </h2>
        <ul>
          <li>
            <strong>
              Lost download link:
            </strong>
            use the
            <a href="/download/resend">
              resend page
            </a>
            for a fresh link.
          </li>
          <li>
            <strong>
              Payment debited but no order:
            </strong>
            email us with your order attempt time and Razorpay payment reference.
          </li>
          <li>
            <strong>
              Refund request:
            </strong>
            read the
            <a href="/refund-policy">
              refund policy
            </a>
            and include your order number.
          </li>
          <li>
            <strong>
              Product question:
            </strong>
            browse the
            <a href="/#faq">
              FAQs
            </a>
            or email us before buying.
          </li>
        </ul>
        <h2>
          Seller details
        </h2>
        <p>
          <strong>
            LibraryBase
          </strong>
          <br />
          Rambhau Mahalgi Chowk, Azad Nagar, Khemani Road, Ulhasnagar-2, Maharashtra 421002, India
          <br />
          Email:
          <a href="mailto:ajay.yadav914086@gmail.com">
            ajay.yadav914086@gmail.com
          </a>
          <br />
          Phone:
          <a href="tel:+919140860635">
            +91 9140860635
          </a>
        </p>
        <p>
          Grievance officer:
          <strong>
            Ajay Yadav
          </strong>
          ·
          <a href="mailto:ajay.yadav914086@gmail.com">
            ajay.yadav914086@gmail.com
          </a>
        </p>
        <h2>
          Support hours
        </h2>
        <p>
          Monday to Saturday, 10am–6pm IST. Messages received outside these hours are answered on the next working day.
        </p>
        <div className="legal-note">
          For medical questions or concerns during pregnancy, contact your doctor or local emergency service. We cannot provide personal medical advice by email.
        </div>
        <p>
          Thank you for supporting a small, thoughtful store. ♡
        </p>
      </div>
    </div>
  </div>
</main>
      <SiteFooter homeAnchors={false} />
    </>
  );
}
