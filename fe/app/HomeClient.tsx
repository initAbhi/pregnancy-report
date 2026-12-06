"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getProduct, PRODUCTS } from "@/lib/config";
import { trackViewContent } from "@/lib/meta-pixel";

type Sample = { src: string; title: string; alt: string };

const SINGLE = getProduct("pregnancy-nutrition-guide");
const BUNDLE = getProduct("complete-pregnancy-bundle");
const CHECKOUT_SINGLE = `/checkout?plan=${SINGLE.slug}`;
const CHECKOUT_BUNDLE = `/checkout?plan=${BUNDLE.slug}`;

const SAMPLES: Sample[] = [
  {
    src: "/images/sample-plate.webp",
    title: "The healthy pregnancy plate",
    alt: "Sample page showing an Indian-style pregnancy plate with dal, roti, rice, vegetables, curd and fruit",
  },
  {
    src: "/images/sample-portions.webp",
    title: "How much to eat",
    alt: "Sample page explaining trimester energy needs and Indian snack ideas",
  },
  {
    src: "/images/sample-planner.webp",
    title: "Personal pregnancy planner",
    alt: "Sample printable page for due date, appointments and questions for the care team",
  },
];

type Review = { quote: string; name: string; place: string; tag: string };

const REVIEW_ROW_A: Review[] = [
  {
    quote: "Finally a guide that talks about poha, dal-roti and curd — not oats bowls I never make.",
    name: "Ananya",
    place: "Pune",
    tag: "Second trimester",
  },
  {
    quote: "I opened the PDF the same evening. The week pages are clear and easy to show my mother.",
    name: "Meera",
    place: "Bengaluru",
    tag: "Instant download",
  },
  {
    quote: "Worth it just for the 7-day veg plan. I stop guessing breakfast every morning.",
    name: "Sneha",
    place: "Ahmedabad",
    tag: "Meal plans",
  },
  {
    quote: "Paid on UPI, got the link in email, and started at my current week. No fuss.",
    name: "Riya",
    place: "Delhi NCR",
    tag: "Easy checkout",
  },
  {
    quote: "The printable appointment tracker is what I use most. Simple and neat.",
    name: "Kavya",
    place: "Hyderabad",
    tag: "Printables",
  },
  {
    quote: "Looks premium for the price. The illustrations make it feel like a real book.",
    name: "Divya",
    place: "Chennai",
    tag: "140 pages",
  },
];

const REVIEW_ROW_B: Review[] = [
  {
    quote: "I wanted Indian food ideas for each week. This matched what I cook at home.",
    name: "Priya",
    place: "Jaipur",
    tag: "Indian meals",
  },
  {
    quote: "Shared the hospital-bag pages with my sister. She said it was practical.",
    name: "Nisha",
    place: "Indore",
    tag: "Birth prep",
  },
  {
    quote: "No medical promises, just clear food pages. That honesty made me trust it more.",
    name: "Aisha",
    place: "Mumbai",
    tag: "Clear & honest",
  },
  {
    quote: "I read on my phone during lunch. The PDF layout still looks good on a small screen.",
    name: "Tanvi",
    place: "Kochi",
    tag: "Phone friendly",
  },
  {
    quote: "Bought it because ads showed Indian plates. The look-inside pages were the same file.",
    name: "Ishita",
    place: "Lucknow",
    tag: "As shown",
  },
  {
    quote: "One payment, no subscription reminder later. Exactly what I wanted.",
    name: "Pooja",
    place: "Nagpur",
    tag: "One-time buy",
  },
];

function ReviewCard({ review }: { review: Review }) {
  return (
    <article className="lp-review-card">
      <div className="lp-review-stars" aria-hidden="true">
        ★★★★★
      </div>
      <p>{review.quote}</p>
      <footer>
        <strong>{review.name}</strong>
        <span>
          {review.place} · {review.tag}
        </span>
      </footer>
    </article>
  );
}

function ReviewMarquee({
  reviews,
  reverse = false,
}: {
  reviews: Review[];
  reverse?: boolean;
}) {
  const loop = [...reviews, ...reviews];
  return (
    <div className={`lp-marquee${reverse ? " reverse" : ""}`}>
      <div className="lp-marquee-track">
        {loop.map((review, i) => (
          <ReviewCard key={`${review.name}-${i}`} review={review} />
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [sample, setSample] = useState<Sample | null>(null);

  const openSample = useCallback((s: Sample) => setSample(s), []);

  useEffect(() => {
    trackViewContent(SINGLE.pricePaise);
  }, []);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (sample) {
      if (!d.open) d.showModal();
    } else if (d.open) {
      d.close();
    }
  }, [sample]);

  return (
    <>
      <SiteHeader />
      <main id="home" className="lp">
        <section className="lp-hero">
          <div className="wrap lp-hero-grid">
            <div className="lp-hero-copy">
              <p className="lp-kicker">Indian pregnancy diet guide · Instant PDF</p>
              <h1>
                Know what to eat this week.
                <em> All 40 weeks, in one illustrated guide.</em>
              </h1>
              <p className="lp-lede">
                A 140-page PDF built around dal, roti, rice, curd and home food — plus a baby-and-mother page for every week, meal ideas, and pages you can print.
              </p>
              <div className="lp-price-row">
                <s>{SINGLE.compareLabel}</s>
                <strong>{SINGLE.priceLabel}</strong>
                <span>One-time · no subscription</span>
              </div>
              <div className="lp-cta-row">
                <a className="btn" href={CHECKOUT_SINGLE}>
                  Get the guide · {SINGLE.priceLabel}
                  <span className="arrow">→</span>
                </a>
                <a className="btn secondary" href="#preview">
                  Look inside
                </a>
              </div>
              <ul className="lp-trust" aria-label="Purchase details">
                <li>Opens right after Razorpay payment</li>
                <li>UPI, cards and net banking</li>
                <li>Email backup · lifetime access</li>
                <li>Can&apos;t open it? We fix it or refund within 7 days</li>
              </ul>
            </div>
            <div className="lp-hero-visual">
              <img
                className="lp-cover"
                src="/images/book-cover.webp"
                alt="Cover of the Healthy Pregnancy Diet Guide, an illustrated Indian pregnancy nutrition ebook"
                width="760"
                height="1083"
                fetchPriority="high"
              />
            </div>
          </div>
        </section>

        <section className="lp-strip" aria-label="What is inside the guide">
          <div className="wrap lp-strip-grid">
            <div><b>140</b><span>illustrated A4 pages</span></div>
            <div><b>40</b><span>weeks, two pages each</span></div>
            <div><b>7-day</b><span>veg and non-veg meal plans</span></div>
            <div><b>PDF</b><span>phone, tablet or print</span></div>
          </div>
        </section>

        <section className="section lp-reviews" id="reviews" aria-label="Reader reviews">
          <div className="wrap">
            <div className="sec-head">
              <p className="eyebrow">READER NOTES</p>
              <h2>Why women keep opening this PDF.</h2>
              <p>Short notes about Indian meals, instant download, and week-by-week pages — not medical promises.</p>
            </div>
          </div>
          <div className="lp-marquee-stack">
            <ReviewMarquee reviews={REVIEW_ROW_A} />
            <ReviewMarquee reviews={REVIEW_ROW_B} reverse />
          </div>
        </section>

        <section className="section lp-fit" id="inside">
          <div className="wrap lp-split">
            <div>
              <p className="eyebrow">IS THIS FOR YOU</p>
              <h2>Made for everyday Indian meals, not a Western diet plan.</h2>
              <ul className="lp-checks">
                <li>You want one place for this week&apos;s food ideas and what is changing.</li>
                <li>You cook or eat poha, khichdi, dal-roti, idli, curd, fruit and home food.</li>
                <li>You want pages you can show your doctor, not a diagnosis.</li>
              </ul>
            </div>
            <div className="lp-not">
              <p>This guide is not</p>
              <ul>
                <li>A substitute for your obstetrician or dietitian</li>
                <li>A promise to prevent complications or change birth weight</li>
                <li>A printed book in the post — it is a digital PDF</li>
                <li>Personal calorie targets or a medicine plan</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="section preview-section" id="preview">
          <div className="wrap">
            <div className="sec-head">
              <p className="eyebrow">LOOK INSIDE</p>
              <h2>Real pages from the 140-page PDF.</h2>
              <p>Tap a page. These are the same illustrated spreads inside the file you download.</p>
            </div>
            <div className="lp-samples">
              {SAMPLES.map((s) => (
                <button key={s.src} className="sample" type="button" onClick={() => openSample(s)}>
                  <img src={s.src} alt={s.alt} loading="lazy" />
                  <b>{s.title}</b>
                  <small>Tap to enlarge</small>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="outline">
          <div className="wrap">
            <div className="sec-head">
              <p className="eyebrow">WHAT YOU OPEN</p>
              <h2>Six parts. You start at your current week.</h2>
            </div>
            <div className="lp-toc">
              <article>
                <span>Pages 1–22</span>
                <h3>Start here</h3>
                <p>How to use the book, the Indian pregnancy plate, food safety, and how much extra food each trimester usually needs.</p>
              </article>
              <article>
                <span>Pages 23–102</span>
                <h3>Weeks 1–40</h3>
                <p>Every week has two pages: baby and mother on one, and an Indian breakfast, lunch, dinner and snack idea on the other.</p>
              </article>
              <article>
                <span>Pages 103–114</span>
                <h3>Meal plans</h3>
                <p>A 7-day vegetarian plan and a 7-day non-vegetarian plan, plus how to build a plate from grains, protein, vegetables and curd.</p>
              </article>
              <article>
                <span>Pages 115–130</span>
                <h3>Wellness and safety</h3>
                <p>Gentle movement, common discomforts, warning signs to discuss with your care team, and questions about medicines and vaccines.</p>
              </article>
              <article>
                <span>Pages 131–136</span>
                <h3>Birth and the first days</h3>
                <p>Hospital-bag checklists, labour preparation notes, and early feeding and recovery pages to read with your hospital&apos;s own advice.</p>
              </article>
              <article>
                <span>Pages 137–140</span>
                <h3>Printable pages</h3>
                <p>Weekly meal planner, appointment and supplement tracker, and a short journal. Print only the pages you want.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="section how-section">
          <div className="wrap">
            <div className="sec-head">
              <p className="eyebrow">AFTER YOU PAY</p>
              <h2>The PDF opens on the next screen.</h2>
            </div>
            <div className="how-grid">
              <article className="how-step">
                <span className="how-num">1</span>
                <h3>Pay once</h3>
                <p>Choose the single guide or the full bundle. UPI, card, RuPay or net banking through Razorpay.</p>
              </article>
              <article className="how-step">
                <span className="how-num">2</span>
                <h3>Download immediately</h3>
                <p>The download page opens when payment is confirmed. Read it on your phone or open it on a laptop.</p>
              </article>
              <article className="how-step">
                <span className="how-num">3</span>
                <h3>Keep the email link</h3>
                <p>We also email the link. Keep it forever — lifetime access on both plans.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="section pricing" id="pricing">
          <div className="wrap">
            <div className="sec-head">
              <p className="eyebrow">CHOOSE YOUR PLAN</p>
              <h2>Buy the single guide, or the full bundle.</h2>
              <p>Both are one-time payments. No subscription.</p>
            </div>
            <div className="lp-plans">
              {PRODUCTS.map((product) => {
                const featured = product.slug === BUNDLE.slug;
                return (
                  <article key={product.slug} className={`plan${featured ? " featured" : ""}`}>
                    {product.badge ? <span className="tag">{product.badge}</span> : null}
                    <p className="eyebrow">{featured ? "COMPLETE BUNDLE" : "SINGLE PDF"}</p>
                    <h2>{product.name}</h2>
                    <p className="description">{product.subtitle}</p>
                    <div className="lp-price-row">
                      <strong>{product.priceLabel}</strong>
                      <s>{product.compareLabel}</s>
                    </div>
                    <ul>
                      {product.features.map((feature) => (
                        <li key={feature}>{feature}</li>
                      ))}
                    </ul>
                    <a
                      className="btn full"
                      href={`/checkout?plan=${product.slug}`}
                    >
                      {featured ? "Get the bundle" : "Get the guide"} · {product.priceLabel}
                      <span className="arrow">→</span>
                    </a>
                  </article>
                );
              })}
            </div>
            <p className="lp-fine" style={{ textAlign: "center", maxWidth: 640, margin: "18px auto 0" }}>
              Sold by TrustExpertz · India · Payments by Razorpay · If a file will not open, email us within 7 days and we will fix access or refund the order.
            </p>
          </div>
        </section>

        <section className="section" id="faq">
          <div className="wrap">
            <div className="sec-head">
              <p className="eyebrow">BEFORE YOU PAY</p>
              <h2>Straight answers.</h2>
            </div>
            <div className="faqs">
              <details open>
                <summary>Is this a book that gets delivered?</summary>
                <p>
                  No. These are digital PDFs. After payment the download page opens right away, and we
                  can also share the file using the email or mobile number you enter at checkout.
                </p>
              </details>
              <details>
                <summary>Will the meals look like food I already cook?</summary>
                <p>
                  Yes. Examples include vegetable poha, khichdi, dal-roti-sabzi, idli, curd, fruit,
                  paneer and thoroughly cooked egg, fish or chicken. It is not a calorie prescription.
                  Adjust it with your doctor or dietitian.
                </p>
              </details>
              <details>
                <summary>Does this replace my doctor?</summary>
                <p>
                  No. It is general education. It does not diagnose, treat or promise a particular
                  pregnancy outcome. Use it to prepare questions for your maternity care team.
                </p>
              </details>
              <details>
                <summary>What if the download fails?</summary>
                <p>
                  Email support@trustexpertz.com within 7 days with your order number (it starts with
                  HP-). We will help you get the file. If we cannot get it to you, we refund the
                  payment.
                </p>
              </details>
              <details>
                <summary>What is the difference between the single PDF and the bundle?</summary>
                <p>
                  The single PDF is the Healthy Pregnancy Diet Guide for {SINGLE.priceLabel}. The
                  Complete Pregnancy Bundle is {BUNDLE.priceLabel} and includes that guide plus the
                  prenatal exercise course, hospital bag &amp; birth planner, postpartum planner and
                  newborn log.
                </p>
              </details>
              <details>
                <summary>Are {SINGLE.priceLabel} and {BUNDLE.priceLabel} one-time payments?</summary>
                <p>
                  Yes. The single guide is {SINGLE.priceLabel} and the bundle is {BUNDLE.priceLabel}.
                  Pay once for the plan you choose — no subscription, no shipping fee, and no account
                  to create. Both include lifetime access.
                </p>
              </details>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
      <div className="mobilebar">
        <div>
          <small>Healthy Pregnancy Diet Guide</small>
          <strong>
            <s className="mobilebar-was">{SINGLE.compareLabel}</s> {SINGLE.priceLabel}
          </strong>
        </div>
        <a className="btn" href={CHECKOUT_SINGLE}>
          Get the guide
          <span className="arrow">→</span>
        </a>
      </div>
      <dialog
        ref={dialogRef}
        className="dialog preview"
        onClose={() => setSample(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setSample(null);
        }}
      >
        <div className="modal-body">
          <button type="button" className="close" aria-label="Close sample page" onClick={() => setSample(null)}>
            ×
          </button>
          {sample ? (
            <>
              <h3 className="sr-only">{sample.title}</h3>
              <img src={sample.src} alt={sample.alt} />
            </>
          ) : null}
        </div>
      </dialog>
    </>
  );
}
