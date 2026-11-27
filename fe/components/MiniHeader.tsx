import Link from "next/link";
import { BrandMark } from "./BrandMark";

export function MiniHeader({ supportEmail = "ajay.yadav914086@gmail.com" }: { supportEmail?: string }) {
  return (
    <div className="mini-header">
      <div className="wrap">
        <Link className="brand" aria-label="Healthy Pregnancy home" href="/">
          <span className="brand-mark">
            <BrandMark />
          </span>
          <span className="brand-copy">
            <strong>Healthy Pregnancy</strong>
            <small>Diet Guide</small>
          </span>
        </Link>
        <div className="mini-header-note">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <rect x="4" y="10" width="16" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
          </svg>
          Secure Razorpay checkout
        </div>
        <Link className="mini-back" href="/#pricing">
          Back to the guide
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Link>
      </div>
      <span className="sr-only">Support: {supportEmail}</span>
    </div>
  );
}
