import Link from "next/link";
import { BrandMark } from "./BrandMark";
import { getProduct } from "@/lib/config";

const SINGLE = getProduct("pregnancy-nutrition-guide");
const BUNDLE = getProduct("complete-pregnancy-bundle");

export function SiteHeader() {
  return (
    <>
      <div className="topbar">
        Single PDF {SINGLE.priceLabel}
        <span>✦</span>
        Full bundle {BUNDLE.priceLabel}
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
            <a href="#pricing">Plans</a>
            <a href="#faq">FAQs</a>
          </div>
          <a className="btn small" href={`/checkout?plan=${BUNDLE.slug}`}>
            Get the bundle · {BUNDLE.priceLabel}
            <span className="arrow">→</span>
          </a>
        </nav>
      </header>
    </>
  );
}
