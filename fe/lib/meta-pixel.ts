import { STORE } from "@/lib/config";

export const META_PIXEL_ID = "1457345489352140";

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

export function productCatalogParams(extra?: Record<string, unknown>) {
  return {
    content_ids: [STORE.productSlug],
    content_name: STORE.productName,
    content_type: "product",
    content_category: "Digital ebook",
    value: STORE.pricePaise / 100,
    currency: "INR",
    ...extra,
  };
}

export function trackViewContent() {
  metaTrack("ViewContent", productCatalogParams());
}

export function trackInitiateCheckout(amountPaise = STORE.pricePaise) {
  metaTrack("InitiateCheckout", {
    ...productCatalogParams({ value: amountPaise / 100 }),
    num_items: 1,
  });
}

export function trackAddPaymentInfo(amountPaise = STORE.pricePaise) {
  metaTrack("AddPaymentInfo", {
    ...productCatalogParams({ value: amountPaise / 100 }),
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

  metaTrack(
    "Purchase",
    {
      ...productCatalogParams({ value: opts.amountPaise / 100 }),
      num_items: 1,
      order_id: opts.orderNumber,
    },
    { eventID: opts.orderNumber },
  );
}

export function trackLead() {
  metaTrack("Lead", {
    content_name: "Contact support",
    currency: "INR",
    value: 0,
  });
}

export function trackContact() {
  metaTrack("Contact");
}
