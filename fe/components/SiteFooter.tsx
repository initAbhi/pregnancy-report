"use client";

import Link from "next/link";
import { BrandMark } from "./BrandMark";

export function SiteFooter({ homeAnchors = true }: { homeAnchors?: boolean }) {
  return (
    <footer>
      <div className="wrap">
        <div className="foot-main">
          <Link className="brand" aria-label="Healthy Pregnancy home" href="/">
            <span className="brand-mark">
              <BrandMark />
            </span>
            <span className="brand-copy">
              <strong>Healthy Pregnancy</strong>
              <small>Diet Guide</small>
            </span>
          </Link>
          <div className="foot-links">
            {homeAnchors ? (
              <>
                <a href="#inside">Inside</a>
                <a href="#preview">Previews</a>
                <a href="#pricing">Pricing</a>
                <a href="#faq">FAQs</a>
              </>
            ) : (
              <>
                <Link href="/#inside">Inside</Link>
                <Link href="/#preview">Previews</Link>
                <Link href="/#pricing">Pricing</Link>
                <Link href="/#faq">FAQs</Link>
              </>
            )}
          </div>
        </div>
        <p className="disclaimer">
          Educational content only; not a replacement for personalised professional medical advice, diagnosis or treatment. Always consult your doctor or dietitian about your individual needs. Digital products are for personal use and may not be resold or redistributed.
        </p>
        <p className="legal-identity">
          Sold by LibraryBase · Rambhau Mahalgi Chowk, Azad Nagar, Khemani Road, Ulhasnagar-2, Maharashtra 421002, India ·{" "}
          <Link href="/contact">Contact us</Link>
        </p>
        <p className="setup" style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
          <Link href="/about">About us</Link>
          <Link href="/pricing">Pricing</Link>
          <Link href="/privacy">Privacy policy</Link>
          <Link href="/terms">Terms of use</Link>
          <Link href="/refund-policy">Refund policy</Link>
          <Link href="/shipping-policy">Shipping policy</Link>
          <Link href="/contact">Contact</Link>
          <button
            type="button"
            className="footer-cookie-button"
            onClick={() => window.dispatchEvent(new Event("hp-open-cookies"))}
          >
            Cookie settings
          </button>
          <a href="tel:+919140860635">+91 9140860635</a>
          <a href="mailto:ajay.yadav914086@gmail.com">ajay.yadav914086@gmail.com</a>
          <span>© 2026 Healthy Pregnancy</span>
        </p>
      </div>
    </footer>
  );
}
