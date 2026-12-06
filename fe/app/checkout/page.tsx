import type { Metadata } from "next";
import { Suspense } from "react";
import CheckoutClient from "./CheckoutClient";

export const metadata: Metadata = {
  title: "Secure checkout | Healthy Pregnancy",
  description: "Complete your secure purchase and download your pregnancy guide instantly.",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <Suspense fallback={<main className="checkout-page"><div className="wrap"><p>Loading checkout…</p></div></main>}>
      <CheckoutClient />
    </Suspense>
  );
}
