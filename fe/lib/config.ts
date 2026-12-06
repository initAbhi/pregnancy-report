export type StoreProduct = {
  slug: string;
  name: string;
  shortName: string;
  subtitle: string;
  priceLabel: string;
  compareLabel: string;
  pricePaise: number;
  comparePaise: number;
  features: string[];
  cover: string;
  badge?: string;
  downloadLimit: number;
};

export const PRODUCTS: StoreProduct[] = [
  {
    slug: "pregnancy-nutrition-guide",
    name: "Healthy Pregnancy Diet Guide",
    shortName: "Single PDF",
    subtitle: "140 illustrated pages for all 40 weeks, written around Indian food.",
    priceLabel: "₹199",
    compareLabel: "₹299",
    pricePaise: 19900,
    comparePaise: 29900,
    badge: "Single guide",
    cover: "/images/book-cover.webp",
    downloadLimit: 9999,
    features: [
      "Week-by-week baby and mother pages",
      "Indian meal ideas for each week",
      "7-day vegetarian and non-vegetarian plans",
      "Food-safety and warning-sign pages",
      "Hospital bag, appointments and meal planner",
      "Instant PDF · lifetime access",
      "Get it in any language",
    ],
  },
  {
    slug: "complete-pregnancy-bundle",
    name: "Complete Pregnancy Bundle",
    shortName: "Full bundle",
    subtitle:
      "Five printable guides for pregnancy, movement, birth, postpartum and your baby's first 90 days.",
    priceLabel: "₹499",
    compareLabel: "₹1,500",
    pricePaise: 49900,
    comparePaise: 150000,
    badge: "Best value",
    cover: "/images/book-cover.webp",
    downloadLimit: 9999,
    features: [
      "Healthy Pregnancy Diet Guide — week-by-week Indian meals and baby notes",
      "Move Together — gentle prenatal partner exercises",
      "Hospital Bag & Birth Planner — calm packing and birth checklists",
      "First 40 Days — postpartum recovery and newborn care planner",
      "Newborn 90 Days + Log — daily feed, sleep and care trackers",
      "Instant download · lifetime access",
      "Get it in any language",
    ],
  },
];

export const DEFAULT_PRODUCT_SLUG = "complete-pregnancy-bundle";

/** Prefills checkout; flat ₹50 off any plan when applied */
export const DEFAULT_COUPON_CODE = "SAVE50";

export function getProduct(slug?: string | null): StoreProduct {
  return (
    PRODUCTS.find((p) => p.slug === slug) ??
    PRODUCTS.find((p) => p.slug === DEFAULT_PRODUCT_SLUG) ??
    PRODUCTS[0]!
  );
}

export function formatSaveLabel(product: StoreProduct): string {
  const save = (product.comparePaise - product.pricePaise) / 100;
  return `₹${new Intl.NumberFormat("en-IN").format(save)} off`;
}

/** @deprecated Prefer PRODUCTS / getProduct — kept for older pages */
export const STORE = {
  name: "Healthy Pregnancy",
  productName: getProduct("pregnancy-nutrition-guide").name,
  productSlug: "pregnancy-nutrition-guide",
  priceLabel: getProduct("pregnancy-nutrition-guide").priceLabel,
  compareLabel: getProduct("pregnancy-nutrition-guide").compareLabel,
  pricePaise: getProduct("pregnancy-nutrition-guide").pricePaise,
  supportEmail: "support@trustexpertz.com",
  seller: "TrustExpertz",
  address: "India",
};
