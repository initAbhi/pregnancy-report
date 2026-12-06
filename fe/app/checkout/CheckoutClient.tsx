"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { MiniHeader } from "@/components/MiniHeader";
import { apiJson } from "@/lib/api";
import {
  DEFAULT_COUPON_CODE,
  DEFAULT_PRODUCT_SLUG,
  PRODUCTS,
  STORE,
  formatSaveLabel,
  getProduct,
} from "@/lib/config";
import {
  trackAddPaymentInfo,
  trackInitiateCheckout,
  trackPurchase,
  trackViewContent,
} from "@/lib/meta-pixel";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (resp: unknown) => void) => void;
    };
  }
}

type CheckoutResponse = {
  order_number: string;
  amount_paise: number;
  currency: string;
  razorpay_order_id: string;
  razorpay_key_id: string | null;
  demo_available: boolean;
  customer: { name: string; email: string | null; phone: string | null };
};

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function normalizePhoneDigits(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

function isValidIndianMobile(value: string) {
  return /^[6-9]\d{9}$/.test(normalizePhoneDigits(value));
}

type VerifyResponse = {
  ok: boolean;
  order_number: string;
  download_token: string | null;
};

function loadRazorpay(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const existing = document.getElementById("razorpay-checkout-script");
    if (existing) {
      existing.addEventListener("load", () => resolve(!!window.Razorpay));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.id = "razorpay-checkout-script";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(!!window.Razorpay);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function formatInr(paise: number) {
  const rupees = paise / 100;
  const digits = Number.isInteger(rupees) ? 0 : 2;
  return `₹${new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: 2,
  }).format(rupees)}`;
}

export default function CheckoutClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const planSlug = searchParams.get("plan") || DEFAULT_PRODUCT_SLUG;
  const product = useMemo(() => getProduct(planSlug), [planSlug]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [coupon, setCoupon] = useState(DEFAULT_COUPON_CODE);
  const [couponApplied, setCouponApplied] = useState<{
    code: string;
    discount_paise: number;
  } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [consentError, setConsentError] = useState(false);

  const totalPaise = useMemo(() => {
    const discount = couponApplied?.discount_paise ?? 0;
    return Math.max(100, product.pricePaise - discount);
  }, [couponApplied, product.pricePaise]);

  useEffect(() => {
    trackViewContent(product.pricePaise);
    trackInitiateCheckout(product.pricePaise);
  }, [product.pricePaise]);

  useEffect(() => {
    setCouponApplied(null);
    setCouponError(null);
    setCoupon((current) => current.trim() || DEFAULT_COUPON_CODE);
  }, [product.slug]);

  function selectPlan(slug: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("plan", slug);
    router.replace(`/checkout?${params.toString()}`, { scroll: false });
  }

  async function applyCoupon() {
    setCouponError(null);
    try {
      const data = await apiJson<{
        code: string;
        discount_paise: number;
      }>("/checkout/coupon", {
        method: "POST",
        body: JSON.stringify({ code: coupon.trim(), product_slug: product.slug }),
      });
      setCouponApplied({ code: data.code, discount_paise: data.discount_paise });
    } catch (e) {
      setCouponApplied(null);
      setCouponError(e instanceof Error ? e.message : "Invalid coupon");
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!consent) {
      setConsentError(true);
      return;
    }
    setConsentError(false);
    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }
    const emailValue = email.trim();
    const phoneValue = normalizePhoneDigits(phone);
    if (emailValue && !isValidEmail(emailValue)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (phone.trim() && !isValidIndianMobile(phone)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!emailValue && !phoneValue) {
      setError("Please enter an email or a mobile number.");
      return;
    }

    setBusy(true);
    try {
      const checkout = await apiJson<CheckoutResponse>("/checkout", {
        method: "POST",
        body: JSON.stringify({
          customer_name: name.trim(),
          email: emailValue || undefined,
          phone: phoneValue || undefined,
          coupon_code: couponApplied?.code,
          product_slug: product.slug,
        }),
      });

      trackInitiateCheckout(checkout.amount_paise);

      if (checkout.demo_available && !checkout.razorpay_key_id) {
        const verified = await apiJson<VerifyResponse>(
          `/checkout/${encodeURIComponent(checkout.order_number)}/demo-complete`,
          { method: "POST" },
        );
        if (!verified.download_token) throw new Error("Payment succeeded but download link missing.");
        trackPurchase({
          orderNumber: checkout.order_number,
          amountPaise: checkout.amount_paise,
          email: checkout.customer.email || undefined,
        });
        window.location.href = `/download/${verified.download_token}`;
        return;
      }

      const ok = await loadRazorpay();
      if (!ok || !window.Razorpay || !checkout.razorpay_key_id) {
        throw new Error("Could not load Razorpay. Please refresh and try again.");
      }

      await apiJson(
        `/checkout/${encodeURIComponent(checkout.order_number)}/payment-started`,
        { method: "POST" },
      );

      trackAddPaymentInfo(checkout.amount_paise);

      const rzp = new window.Razorpay({
        key: checkout.razorpay_key_id,
        amount: checkout.amount_paise,
        currency: checkout.currency || "INR",
        name: STORE.name,
        description: product.name,
        order_id: checkout.razorpay_order_id,
        prefill: {
          name: checkout.customer.name,
          ...(checkout.customer.email ? { email: checkout.customer.email } : {}),
          ...(checkout.customer.phone ? { contact: checkout.customer.phone } : {}),
        },
        theme: { color: "#d8467e" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verified = await apiJson<VerifyResponse>(
              `/checkout/${encodeURIComponent(checkout.order_number)}/verify`,
              {
                method: "POST",
                body: JSON.stringify(response),
              },
            );
            if (!verified.download_token) {
              throw new Error("Payment verified but download link missing.");
            }
            trackPurchase({
              orderNumber: checkout.order_number,
              amountPaise: checkout.amount_paise,
              email: checkout.customer.email || undefined,
            });
            window.location.href = `/download/${verified.download_token}`;
          } catch (err) {
            setBusy(false);
            setError(err instanceof Error ? err.message : "Could not verify payment.");
          }
        },
        modal: {
          ondismiss: () => {
            setBusy(false);
            void apiJson(
              `/checkout/${encodeURIComponent(checkout.order_number)}/payment-failed`,
              { method: "POST" },
            ).catch(() => undefined);
          },
        },
      });

      rzp.on("payment.failed", () => {
        setBusy(false);
        setError("Payment failed. Please try again or contact support.");
        void apiJson(
          `/checkout/${encodeURIComponent(checkout.order_number)}/payment-failed`,
          { method: "POST" },
        ).catch(() => undefined);
      });

      rzp.open();
    } catch (err) {
      setBusy(false);
      setError(err instanceof Error ? err.message : "Checkout failed.");
    }
  }

  return (
    <>
      <MiniHeader />
      <main>
        <div className="checkout-page">
          <div className="wrap">
            <div className="checkout-head">
              <span className="eyebrow">SECURE CHECKOUT</span>
              <h1>
                One little step before <em>your download.</em>
              </h1>
              <p>
                Choose the single PDF or the full bundle, add your details and pay securely. Your
                download page opens the moment the payment is confirmed.
              </p>
            </div>

            <div className="checkout-progress" aria-label="Checkout progress">
              <span className="checkout-step done">
                <i>✓</i> Choose plan
              </span>
              <span className="checkout-step active">
                <i>2</i> Details & payment
              </span>
              <span className="checkout-step">
                <i>3</i> Download
              </span>
            </div>

            <div className="checkout-layout">
              <div className="checkout-main">
                <div className="plan-picker-label">
                  <span>Your plan</span>
                  <span className="pill-soft">Instant digital delivery</span>
                </div>
                <div className="plan-picker" role="radiogroup" aria-label="Choose a plan">
                  {PRODUCTS.map((option) => {
                    const selected = option.slug === product.slug;
                    return (
                      <button
                        key={option.slug}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        className={`plan-option${selected ? " active" : ""}`}
                        onClick={() => selectPlan(option.slug)}
                      >
                        <small>{option.badge || option.shortName}</small>
                        <strong>{option.name}</strong>
                        <span className="plan-price">
                          <b>{option.priceLabel}</b>
                          <s>{option.compareLabel}</s>
                        </span>
                        <span className="plan-check" aria-hidden>
                          <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M2.5 6.2 4.8 8.5 9.5 3.5" />
                          </svg>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <form className="checkout-card" noValidate onSubmit={onSubmit}>
                  <div className="checkout-card-head">
                    <div>
                      <h2>Where should we send it?</h2>
                      <p>
                        You can download the PDF right after payment. Enter an email or mobile
                        number — one is required so we can share the PDF with you.
                      </p>
                    </div>
                    <span className="checkout-lock">
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
                        <rect x="4" y="10" width="16" height="11" rx="2" />
                        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                      </svg>
                      Secure
                    </span>
                  </div>

                  <div className="checkout-card-body">
                    <div className="field-grid">
                      <div className="field full">
                        <label htmlFor="checkout-name">Full name</label>
                        <input
                          id="checkout-name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          placeholder="Your full name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="checkout-email">
                          Email address <span className="optional-label">optional</span>
                        </label>
                        <input
                          id="checkout-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          placeholder="you@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="checkout-phone">
                          Mobile number <span className="optional-label">optional</span>
                        </label>
                        <div className="phone-input">
                          <span>+91</span>
                          <input
                            id="checkout-phone"
                            name="tel"
                            type="tel"
                            inputMode="numeric"
                            autoComplete="tel-national"
                            placeholder="10-digit mobile"
                            value={phone}
                            onChange={(e) => {
                              const next = e.target.value.replace(/\D/g, "").slice(0, 10);
                              setPhone(next);
                            }}
                            maxLength={10}
                          />
                        </div>
                      </div>
                    </div>
                    <p className="field-hint" style={{ marginTop: 8 }}>
                      Email, mobile, or both — one is required so we can share the PDF.
                    </p>

                    <label className={`consent-row${consentError ? " error" : ""}`}>
                      <input
                        type="checkbox"
                        checked={consent}
                        onChange={(e) => {
                          setConsent(e.target.checked);
                          if (e.target.checked) setConsentError(false);
                        }}
                      />
                      <span>
                        I am 18 or older. I agree to the{" "}
                        <Link href="/terms" target="_blank">
                          terms of use
                        </Link>{" "}
                        and{" "}
                        <Link href="/refund-policy" target="_blank">
                          refund policy
                        </Link>
                        , and understand this is an educational digital product, not medical advice.
                      </span>
                    </label>
                    {consentError ? (
                      <p className="checkout-consent-error">Please accept the terms to continue.</p>
                    ) : null}

                    {error ? <p className="checkout-error">{error}</p> : null}

                    <button className="pay-button" type="submit" disabled={busy}>
                      {busy ? (
                        <>
                          <span className="spinner" aria-hidden />
                          Please wait…
                        </>
                      ) : (
                        <>
                          Pay {formatInr(totalPaise)} securely
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
                            <rect x="4" y="10" width="16" height="11" rx="2" />
                            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                          </svg>
                        </>
                      )}
                    </button>

                    <p className="payment-assurance">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
                        <path d="m9 12 2 2 4-4" />
                      </svg>
                      Your payment details are handled securely by Razorpay.
                    </p>

                    <div className="checkout-guarantee">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
                        <path d="m9 12 2 2 4-4" />
                      </svg>
                      <span>
                        Can&apos;t access your files?{" "}
                        <Link href="/refund-policy">
                          Write to us within 7 days and we&apos;ll fix it or refund your order.
                        </Link>
                      </span>
                    </div>

                    <div className="payment-methods checkout-payment-methods" aria-label="Payment methods accepted">
                      <span className="pay-pill">UPI</span>
                      <span className="pay-pill">Visa</span>
                      <span className="pay-pill">Mastercard</span>
                      <span className="pay-pill">RuPay</span>
                      <span className="pay-pill">Net banking</span>
                      <span className="pay-pill">Wallets</span>
                      <span className="pay-pill razorpay">Razorpay</span>
                    </div>

                    <p className="checkout-help">
                      Need help? <a href={`mailto:${STORE.supportEmail}`}>Email us</a>
                    </p>
                  </div>
                </form>
              </div>

              <aside className="checkout-side" aria-label="Order summary">
                <div className="summary-card">
                  <div className="summary-head">
                    <h2>Order summary</h2>
                    <span>Digital download</span>
                  </div>
                  <div className="summary-product">
                    <img src={product.cover} alt={product.name} />
                    <div>
                      <h3>{product.name}</h3>
                      <p>{product.subtitle}</p>
                    </div>
                  </div>
                  <ul className="summary-features">
                    {product.features.slice(0, 4).map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>

                  <div
                    className={`coupon-offer${couponApplied ? " is-applied" : " is-ready"}`}
                  >
                    <div className="coupon-offer-head">
                      <span className="coupon-offer-badge">₹50 OFF</span>
                      <div>
                        <strong>
                          {couponApplied
                            ? "Extra ₹50 saved"
                            : "Extra ₹50 off ready for you"}
                        </strong>
                        <p>
                          {couponApplied
                            ? `${couponApplied.code} unlocked · −${formatInr(couponApplied.discount_paise)}`
                            : `Code ${DEFAULT_COUPON_CODE} is filled in — tap Apply to unlock it`}
                        </p>
                      </div>
                    </div>
                    <div className="coupon-input-row">
                      <input
                        id="coupon"
                        type="text"
                        value={coupon}
                        onChange={(e) => {
                          setCoupon(e.target.value.toUpperCase());
                          setCouponError(null);
                          if (couponApplied) setCouponApplied(null);
                        }}
                        placeholder="Enter code"
                        autoComplete="off"
                        aria-label="Coupon code"
                      />
                      {couponApplied ? (
                        <button
                          type="button"
                          className="coupon-remove"
                          onClick={() => {
                            setCouponApplied(null);
                            setCoupon(DEFAULT_COUPON_CODE);
                            setCouponError(null);
                          }}
                        >
                          Remove
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="coupon-apply coupon-apply-flash"
                          onClick={applyCoupon}
                          disabled={!coupon.trim()}
                        >
                          Apply ₹50 off
                        </button>
                      )}
                    </div>
                    {couponError ? <p className="coupon-error">{couponError}</p> : null}
                  </div>

                  <div className="summary-totals">
                    <div className="summary-row">
                      <span>{product.name}</span>
                      <span>{product.priceLabel}</span>
                    </div>
                    <div className="summary-row">
                      <span>Digital delivery</span>
                      <span>Free</span>
                    </div>
                    <div className="summary-row">
                      <span>You save</span>
                      <span className="summary-saving">{formatSaveLabel(product)}</span>
                    </div>
                    {couponApplied ? (
                      <div className="summary-row discount-row">
                        <span>Coupon {couponApplied.code}</span>
                        <span>−{formatInr(couponApplied.discount_paise)}</span>
                      </div>
                    ) : null}
                    <div className="summary-row total">
                      <span>Total</span>
                      <b>{formatInr(totalPaise)}</b>
                    </div>
                  </div>

                  <div className="checkout-next">
                    <strong>What happens next</strong>
                    <ul>
                      <li>Your download page opens immediately after payment.</li>
                      <li>We can also share the PDF on the email or mobile you enter.</li>
                      <li>Lifetime access · download anytime.</li>
                    </ul>
                  </div>
                </div>
                <p className="secure-payment">
                  <strong>Razorpay</strong> · PCI-DSS compliant · 100% secure payment
                </p>
                <p className="checkout-legal">
                  One-time purchase. No subscription. No account needed. By paying you agree to our{" "}
                  <Link href="/terms">terms</Link> and <Link href="/refund-policy">refund policy</Link>.
                </p>
              </aside>
            </div>
          </div>
        </div>
      </main>
      <footer className="mini-footer">
        <div className="wrap">
          <p>© 2026 Healthy Pregnancy. Digital downloads. Educational content only.</p>
          <p>
            Sold by {STORE.seller} · {STORE.address}
          </p>
          <div className="foot-links">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/refund-policy">Refund policy</Link>
            <Link href="/contact">Contact</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
