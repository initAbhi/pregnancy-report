import Link from "next/link";

const items = [
  { href: "/about", label: "About" },
  { href: "/pricing", label: "Pricing" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/refund-policy", label: "Refund policy" },
  { href: "/shipping-policy", label: "Shipping" },
  { href: "/contact", label: "Contact" },
  { href: "/#faq", label: "FAQs" },
] as const;

export type LegalActive =
  | "about"
  | "pricing"
  | "privacy"
  | "terms"
  | "refund-policy"
  | "shipping-policy"
  | "contact";

export function LegalNav({ active }: { active: LegalActive }) {
  return (
    <nav className="legal-nav" aria-label="Store policies">
      {items.map((item) => {
        const isActive =
          (active === "about" && item.href === "/about") ||
          (active === "pricing" && item.href === "/pricing") ||
          (active === "privacy" && item.href === "/privacy") ||
          (active === "terms" && item.href === "/terms") ||
          (active === "refund-policy" && item.href === "/refund-policy") ||
          (active === "shipping-policy" && item.href === "/shipping-policy") ||
          (active === "contact" && item.href === "/contact");
        return (
          <Link
            key={item.href}
            href={item.href}
            className={isActive ? "active" : undefined}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
