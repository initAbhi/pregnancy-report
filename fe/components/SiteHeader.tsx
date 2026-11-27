import Link from "next/link";
import { BrandMark } from "./BrandMark";

export function SiteHeader() {
  return (
    <>
      <div className="topbar">
        Instant PDF
        <span>✦</span>
        One-time purchase
        <span>✦</span>
        Secure Razorpay checkout
      </div>
      <header>
        <nav className="wrap nav" aria-label="Main navigation">
          <Link className="brand" aria-label="Healthy Pregnancy home" href="/">
            <span className="brand-mark">
              <BrandMark />
            </span>
            <span className="brand-copy">
              <strong>Healthy Pregnancy</strong>
              <small>Diet Guide</small>
            </span>
          </Link>
          <div className="navlinks">
            <a href="#inside">What&apos;s inside</a>
            <a href="#preview">Preview pages</a>
            <a href="#pricing">The guide</a>
            <a href="#faq">FAQs</a>
          </div>
          <a className="btn small" href="#pricing">
            Get the guide
            <span className="arrow">→</span>
          </a>
        </nav>
      </header>
    </>
  );
}
