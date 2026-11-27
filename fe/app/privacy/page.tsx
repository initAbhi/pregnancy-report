import type { Metadata } from "next";
import { MiniHeader } from "@/components/MiniHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LegalNav } from "@/components/LegalNav";

export const metadata: Metadata = {
  title: "Privacy policy | Healthy Pregnancy",
};

export default function Page() {
  return (
    <>
      <MiniHeader />
      <main className="legal-page">
  <div className="legal-wrap">
    <div className="legal-hero">
      <span className="eyebrow">
        YOUR INFORMATION
      </span>
      <h1>
        Privacy policy
      </h1>
      <p>
        A plain-language explanation of what we collect, why we collect it, and the choices you have.
      </p>
    </div>
    <LegalNav active="privacy" />
    <div className="legal-card">
      <div className="legal-body">
        <p>
          <strong>
            Last updated:
          </strong>
          November 2026
        </p>
        <h2>
          Who we are
        </h2>
        <p>
          Healthy Pregnancy
          is a digital store selling pregnancy nutrition and wellness ebooks. It is operated by
          <strong>
            LibraryBase
          </strong>
          ,
          Rambhau Mahalgi Chowk, Azad Nagar, Khemani Road, Ulhasnagar-2, Maharashtra 421002, India
          . In this policy, “we”, “us” and “our” refer to
          Healthy Pregnancy
          and its operator. You can reach us at
          <a href="mailto:ajay.yadav914086@gmail.com">
            ajay.yadav914086@gmail.com
          </a>
          or
          <a href="tel:+919140860635">
            +91 9140860635
          </a>
          .
        </p>
        <p>
          Our grievance officer is
          <strong>
            Ajay Yadav
          </strong>
          , reachable at
          <a href="mailto:ajay.yadav914086@gmail.com">
            ajay.yadav914086@gmail.com
          </a>
          .
        </p>
        <h2>
          Legal bases
        </h2>
        <p>
          We process order and delivery data to perform our contract with you. We use analytics (browser measurement through Google Analytics for Firebase) and Meta advertising cookies by default, as described in the notice below, and you can turn them off at any time using the Cookie settings link in the footer. We also process data where necessary for fraud prevention, security, accounting and responding to support requests.
        </p>
        <h2>
          What we collect
        </h2>
        <p>
          When you use our store or buy a guide, we may collect:
        </p>
        <ul>
          <li>
            <strong>
              Order details:
            </strong>
            your name, email address, phone number, the product you bought, order number, amount and order status.
          </li>
          <li>
            <strong>
              Payment references:
            </strong>
            the Razorpay order and payment identifiers needed to confirm and refund your payment. We never receive or store your full card, UPI or bank credentials.
          </li>
          <li>
            <strong>
              Delivery details:
            </strong>
            download timestamps, file names, download counts, IP address and browser information, so we can keep links secure and help if a download fails.
          </li>
          <li>
            <strong>
              Usage and marketing data:
            </strong>
            pages visited, buttons clicked, approximate device type, browser, referrer, UTM campaign values, IP address and, where enabled, Meta browser identifier cookies such as
            <code>
              _fbp
            </code>
            and
            <code>
              _fbc
            </code>
            .
          </li>
        </ul>
        <h2>
          Why we use it
        </h2>
        <ul>
          <li>
            To process your order and deliver your ebook files.
          </li>
          <li>
            To email your download link and respond to support requests.
          </li>
          <li>
            To understand how the store is working, improve the checkout and measure our advertising.
          </li>
          <li>
            To prevent fraud, enforce download limits and meet legal or accounting obligations.
          </li>
        </ul>
        <h2>
          Payments
        </h2>
        <p>
          Payments are processed by
          <a href="https://razorpay.com/privacy/" target="_blank" rel="noopener noreferrer">
            Razorpay
          </a>
          . When you pay, Razorpay receives the information needed to process the transaction and may use it under its own privacy policy. We receive a payment confirmation and identifiers, not your card number or UPI PIN.
        </p>
        <h2>
          Analytics, cookies and Meta
        </h2>
        <p>
          Analytics and advertising measurement are on by default. Essential cookies and storage keep the store and checkout secure. We load Google Analytics for Firebase, which sets first-party measurement cookies such as
          <code>
            _ga
          </code>
          and
          <code>
            {'_ga_<id>'}
          </code>
          and records page views and store events. We also load the Meta Pixel, which may set cookies such as
          <code>
            _fbp
          </code>
          and
          <code>
            _fbc
          </code>
          , and we send server-side Meta Conversions API purchase events. A purchase event may include hashed email and phone values. You can turn analytics and advertising measurement off at any time from Cookie settings; turning them off stops further events and pixels on your next page load.
        </p>
        <p>
          We use browser storage to remember your first-touch campaign details, a session identifier and your cart attribution during checkout. You can change or withdraw your cookie choice at any time using the
          <strong>
            Cookie settings
          </strong>
          link in the footer. You can also block or clear cookies and site data in your browser settings; checkout may still work, but campaign attribution and some measurement will not.
        </p>
        <h2>
          Who we share data with
        </h2>
        <p>
          We share only what is needed with:
        </p>
        <ul>
          <li>
            <strong>
              Razorpay
            </strong>
            for payment processing and refunds.
          </li>
          <li>
            <strong>
              Brevo
            </strong>
            for transactional email delivery.
          </li>
          <li>
            <strong>
              Hosting providers
            </strong>
            that run the store securely.
          </li>
          <li>
            <strong>
              Meta
            </strong>
            for advertising measurement and optimisation.
          </li>
          <li>
            <strong>
              Google (Firebase)
            </strong>
            for analytics measurement.
          </li>
          <li>
            <strong>
              Accountants or authorities
            </strong>
            where required by law.
          </li>
        </ul>
        <p>
          We do not sell your personal information.
        </p>
        <h2>
          How long we keep it
        </h2>
        <p>
          Order and payment records are kept as long as needed for delivery, support, accounting and legal requirements. Analytics events are typically kept for up to 24 months. You can ask us to delete data that we are not required to retain.
        </p>
        <h2>
          Your choices
        </h2>
        <p>
          You can ask us for a copy of the personal data we hold about you, ask us to correct it, or ask us to delete it where the law allows. Email
          <a href="mailto:ajay.yadav914086@gmail.com">
            ajay.yadav914086@gmail.com
          </a>
          from the address used at checkout. We may need to verify your order before acting on a request. For data-protection grievances, contact our grievance officer,
          <strong>
            Ajay Yadav
          </strong>
          , at
          <a href="mailto:ajay.yadav914086@gmail.com">
            ajay.yadav914086@gmail.com
          </a>
          .
        </p>
        <h2>
          Security
        </h2>
        <p>
          Download links are unique and time-limited, files are stored privately and payments are verified with signatures. No online service can promise perfect security, but we work to keep your data and your purchase protected.
        </p>
        <h2>
          Children
        </h2>
        <p>
          This store is intended for adults. It is not directed at children, and we do not knowingly collect personal information from children.
        </p>
        <h2>
          Changes
        </h2>
        <p>
          We may update this policy occasionally. The date at the top shows when it last changed. Material changes will be reflected on this page.
        </p>
        <div className="legal-note">
          Data controller:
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
      </div>
    </div>
  </div>
</main>
      <SiteFooter homeAnchors={false} />
    </>
  );
}
