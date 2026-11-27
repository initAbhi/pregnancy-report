import type { Metadata } from "next";
import { MiniHeader } from "@/components/MiniHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LegalNav } from "@/components/LegalNav";

export const metadata: Metadata = {
  title: "Terms of use | Healthy Pregnancy",
};

export default function Page() {
  return (
    <>
      <MiniHeader />
      <main className="legal-page">
  <div className="legal-wrap">
    <div className="legal-hero">
      <span className="eyebrow">
        THE FINE PRINT
      </span>
      <h1>
        Terms of use
      </h1>
      <p>
        The simple agreement between you and our little store when you buy a digital guide.
      </p>
    </div>
    <LegalNav active="terms" />
    <div className="legal-card">
      <div className="legal-body">
        <p>
          <strong>
            Last updated:
          </strong>
          November 2026
        </p>
        <h2>
          About this store
        </h2>
        <p>
          Healthy Pregnancy
          sells digital pregnancy nutrition and wellness guides. It is operated by
          <strong>
            LibraryBase
          </strong>
          ,
          Rambhau Mahalgi Chowk, Azad Nagar, Khemani Road, Ulhasnagar-2, Maharashtra 421002, India
          . You can contact us at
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
          By buying or downloading a guide, you agree to these terms. If you do not agree, please do not complete a purchase.
        </p>
        <h2>
          Eligibility
        </h2>
        <p>
          You must be at least 18 years old to purchase from this store. By completing a purchase, you confirm that you are 18 or older and have the legal capacity to enter into this agreement.
        </p>
        <h2>
          Your purchase and licence
        </h2>
        <p>
          When you buy a product, we grant you a personal, non-exclusive, non-transferable licence to use the files for your own family's private use. You may read the guide on your own devices and print pages for personal use.
        </p>
        <p>
          You may not:
        </p>
        <ul>
          <li>
            Resell, rent, sublicense, share or publicly distribute the files.
          </li>
          <li>
            Upload the files to file-sharing sites, social media or messaging groups.
          </li>
          <li>
            Copy or reuse substantial parts of the text, illustrations or layout for another product.
          </li>
          <li>
            Use the files for commercial training, classes or clinics without written permission.
          </li>
        </ul>
        <h2>
          Orders and payment
        </h2>
        <p>
          Prices are shown in Indian rupees and are one-time payments unless stated otherwise. Payments are processed by Razorpay. We do not store your card or UPI credentials. An order is confirmed only when payment is successfully captured and verified.
        </p>
        <p>
          If a payment fails but your account is debited, contact us with the order number and payment reference. We will check the payment status with Razorpay and help resolve it.
        </p>
        <h2>
          Delivery
        </h2>
        <p>
          After a successful payment, your download page opens immediately and we email the link to the address you provided. Your link is valid for 30 days and allows up to 5 downloads unless the product page states otherwise. If the link expires, you can request a fresh one from the resend page.
        </p>
        <p>
          Please use an accurate email address that belongs to you. If you do not receive the email, check spam and your promotions folder, then use the resend page or contact support.
        </p>
        <h2>
          Refunds
        </h2>
        <p>
          Refunds are handled under our
          <a href="/refund-policy">
            refund policy
          </a>
          . Because this is a digital product delivered immediately, refunds are limited to cases where we cannot deliver or resolve access. Nothing in these terms limits rights you may have under applicable consumer law.
        </p>
        <h2>
          Medical disclaimer
        </h2>
        <p>
          Our guides are general educational content only. They are not medical advice, diagnosis or treatment, and they do not replace advice from your doctor, dietitian or other qualified professional. Pregnancy nutrition needs vary from person to person. Always consult your healthcare provider before changing your diet and seek urgent medical help if you feel unwell.
        </p>
        <h2>
          Accuracy and availability
        </h2>
        <p>
          We work to keep the store and products available and accurate, but we cannot promise uninterrupted access. Occasionally we may need to update, replace or temporarily withdraw files for maintenance, corrections or legal reasons. We will keep your access working or offer a fair remedy if an update affects your download.
        </p>
        <h2>
          Intellectual property
        </h2>
        <p>
          The guides, text, illustrations, covers, brand name and website design belong to us or our licensors. These terms do not transfer ownership of any of that material.
        </p>
        <h2>
          Limitation of liability
        </h2>
        <p>
          To the extent allowed by law, our total liability for a claim related to an order will not exceed the amount you paid for that order. We are not liable for indirect losses, such as lost opportunities or damages arising from misuse of the content. This does not exclude liability that cannot be excluded by law.
        </p>
        <h2>
          Governing law
        </h2>
        <p>
          These terms are governed by the laws of India. If we cannot resolve a disagreement through a conversation, the courts of India will have jurisdiction, subject to your statutory rights.
        </p>
        <h2>
          Contact and grievances
        </h2>
        <p>
          Questions about these terms or a consumer grievance? Write to
          <a href="mailto:ajay.yadav914086@gmail.com">
            ajay.yadav914086@gmail.com
          </a>
          . Our grievance officer is
          <strong>
            Ajay Yadav
          </strong>
          , reachable at
          <a href="mailto:ajay.yadav914086@gmail.com">
            ajay.yadav914086@gmail.com
          </a>
          .
          Phone: +91 9140860635.
        </p>
        <p>
          We aim to acknowledge consumer grievances within 48 hours and resolve them within 15 days, subject to applicable law.
        </p>
        <div className="legal-note">
          Seller:
          LibraryBase
          ·
          Rambhau Mahalgi Chowk, Azad Nagar, Khemani Road, Ulhasnagar-2, Maharashtra 421002, India
          ·
          ajay.yadav914086@gmail.com
          · +91 9140860635
        </div>
      </div>
    </div>
  </div>
</main>
      <SiteFooter homeAnchors={false} />
    </>
  );
}
