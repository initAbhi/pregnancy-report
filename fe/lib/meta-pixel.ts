/**
 * Meta Pixel helpers (health-safe payloads).
 *
 * Meta Business Tools Terms forbid sharing event data that implies health
 * status (pregnancy, medical conditions, etc.). Do NOT send product names,
 * slugs, categories, or URLs that contain health words in custom params.
 * Keep only neutral ecommerce fields: value, currency, opaque SKU, num_items.
 */
export const META_PIXEL_ID = "1457345489352140";

/** Opaque catalog id — no health words (not the real product slug). */
export const META_CONTENT_ID = "TE-PDF-001";

const CONSENT_KEY = "hp_ad_consent";
const PURCHASE_KEY_PREFIX = "hp_meta_purchase_";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown;
  }
}

export type MetaConsent = "granted" | "denied";

export function getMetaConsent(): MetaConsent {
  if (typeof window === "undefined") return "granted";
  try {
    return localStorage.getItem(CONSENT_KEY) === "denied" ? "denied" : "granted";
  } catch {
    return "granted";
  }
}

export function setMetaConsent(value: MetaConsent) {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event("hp-meta-consent"));
}

function adsAllowed() {
  return getMetaConsent() === "granted";
}

export function metaTrack(
  event: string,
  params?: Record<string, unknown>,
  options?: { eventID?: string },
) {
  if (typeof window === "undefined" || !adsAllowed()) return;
  const fbq = window.fbq;
  if (typeof fbq !== "function") return;
  if (options?.eventID) {
    fbq("track", event, params ?? {}, { eventID: options.eventID });
  } else {
    fbq("track", event, params ?? {});
  }
}

export function metaTrackCustom(
  event: string,
  params?: Record<string, unknown>,
) {
  if (typeof window === "undefined" || !adsAllowed()) return;
  const fbq = window.fbq;
  if (typeof fbq !== "function") return;
  fbq("trackCustom", event, params ?? {});
}

/** Neutral params only — safe for health-categorized sites. */
export function productCatalogParams(extra?: Record<string, unknown>) {
  return {
    content_ids: [META_CONTENT_ID],
    content_type: "product",
    currency: "INR",
    ...extra,
  };
}

export function trackViewContent(amountPaise?: number) {
  metaTrack(
    "ViewContent",
    productCatalogParams(
      typeof amountPaise === "number" ? { value: amountPaise / 100 } : undefined,
    ),
  );
}

export function trackInitiateCheckout(amountPaise: number) {
  metaTrack("InitiateCheckout", {
    ...productCatalogParams({ value: amountPaise / 100 }),
    num_items: 1,
  });
}

export function trackAddPaymentInfo(amountPaise: number) {
  metaTrack("AddPaymentInfo", {
    ...productCatalogParams({ value: amountPaise / 100 }),
    num_items: 1,
  });
}

export function trackPurchase(opts: {
  orderNumber: string;
  amountPaise: number;
  email?: string;
}) {
  if (typeof window === "undefined") return;
  const key = `${PURCHASE_KEY_PREFIX}${opts.orderNumber}`;
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {
    /* continue */
  }

  // Do not send email/phone/name — health sites + PII is high risk.
  // eventID stays opaque for dedupe; avoid putting health words in params.
  metaTrack(
    "Purchase",
    {
      ...productCatalogParams({ value: opts.amountPaise / 100 }),
      num_items: 1,
    },
    { eventID: opts.orderNumber },
  );
}

export function trackLead() {
  metaTrack("Lead", {
    currency: "INR",
    value: 0,
  });
}

export function trackContact() {
  metaTrack("Contact");
}
