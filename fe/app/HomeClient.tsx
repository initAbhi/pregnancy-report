"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { STORE } from "@/lib/config";
import { trackViewContent } from "@/lib/meta-pixel";

type Sample = { src: string; title: string; alt: string };

export default function HomePage() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [sample, setSample] = useState<Sample | null>(null);

  const openSample = useCallback((s: Sample) => {
    setSample(s);
  }, []);

  useEffect(() => {
    trackViewContent(STORE.pricePaise);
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
      <main id="home">
<section className="hero">
    <div className="wrap hero-layout">
      <div className="hero-copy">
        <span className="eyebrow">
          <span className="dot">
            ✦
          </span>
          A GENTLE GUIDE FOR YOUR 40-WEEK JOURNEY
        </span>
        <h1>
          Good food. A little guidance.
          <em>
            Every beautiful week.
          </em>
        </h1>
        <p className="lede">
          The
          <b>
            Pregnancy Nutrition Guide
          </b>
          brings together baby-development information, pregnancy nutrition, practical Indian meal ideas and simple planners — in one beautifully illustrated ebook.
        </p>
        <div className="mini-checks">
          <span>
            <i>
              ✓
            </i>
            140-page guide
          </span>
          <span>
            <i>
              ✓
            </i>
            40 weekly chapters
          </span>
          <span>
            <i>
              ✓
            </i>
            Indian food ideas
          </span>
        </div>
        <div className="hero-cta">
          <a className="btn" href="#pricing">
            Get the guide · ₹49
            <span className="arrow">
              →
            </span>
          </a>
          <a className="btn secondary" href="#preview">
            See 3 sample pages
          </a>
        </div>
        <div className="hero-trust" aria-label="What you get">
          <span>
            <i aria-hidden="true">
              ✓
            </i>
            Instant PDF
          </span>
          <span>
            <i aria-hidden="true">
              ✓
            </i>
            Secure Razorpay
          </span>
          <span>
            <i aria-hidden="true">
              ✓
            </i>
            30-day access
          </span>
          <span>
            <i aria-hidden="true">
              ✓
            </i>
            5 downloads
          </span>
          <span>
            <i aria-hidden="true">
              ✓
            </i>
            7-day support guarantee
          </span>
        </div>
        <p className="fine">
          Digital PDF · One-time purchase · No subscription · Secure Razorpay checkout
        </p>
        <p className="fine">
          Educational content only — not medical advice. Always consult your doctor or dietitian.
        </p>
      </div>
      <div className="hero-visual">
        <div className="halo">
        </div>
        <img className="book" src="/images/book-cover.webp" alt="Pregnancy Nutrition Guide cover showing an Indian mother-to-be and nutritious Indian food" width="760" height="1083" fetchPriority="high" />
        <div className="floating a">
          <b>
            40 weeks ♡
          </b>
          One step at a time
        </div>
        <div className="floating b">
          <b>
            Made for real life
          </b>
          Dal, roti, fruits & more
        </div>
      </div>
    </div>
  </section>
  <div className="stats-section">
    <div className="wrap stats">
      <div>
        <strong>
          140
        </strong>
        <small>
          illustrated pages
        </small>
      </div>
      <div>
        <strong>
          40
        </strong>
        <small>
          pregnancy-week chapters
        </small>
      </div>
      <div>
        <strong>
          Indian
        </strong>
        <small>
          meal inspiration
        </small>
      </div>
      <div>
        <strong>
          1 guide
        </strong>
        <small>
          pregnancy to postpartum
        </small>
      </div>
    </div>
  </div>
  <section className="section" id="inside">
    <div className="wrap">
      <div className="sec-head">
        <span className="eyebrow">
          EVERYTHING IN ONE PLACE
        </span>
        <h2>
          Less searching.
          <br />
          More feeling
          <em style={{color: '#b64d79', fontWeight: '400'}}>
            prepared.
          </em>
        </h2>
        <p>
          Made to help you understand the journey, plan nutritious meals and remember the small things that matter.
        </p>
      </div>
      <div className="features">
        <article className="feature">
          <div className="iconbox">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M7 2v6M17 2v6M3 10h18M8 14h3M13 14h3M8 18h3" />
            </svg>
          </div>
          <h3>
            Week-by-week clarity
          </h3>
          <p>
            Read about baby's development and common body changes, one week at a time.
          </p>
        </article>
        <article className="feature">
          <div className="iconbox">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M3 12c0 6 4 9 9 9s9-3 9-9H3ZM5 9h14M7 6h10M9 3h6" />
              <path d="M7 15c2 2 8 2 10 0" />
            </svg>
          </div>
          <h3>
            Indian meal ideas
          </h3>
          <p>
            Discover balanced meals using familiar foods such as dal, roti, curd and vegetables.
          </p>
        </article>
        <article className="feature">
          <div className="iconbox">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M9 3H5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8l-5-5h-4" />
              <path d="M15 3v6h6M7 13l2 2 4-4M7 19h10" />
            </svg>
          </div>
          <h3>
            Easy checklists
          </h3>
          <p>
            Keep meals, appointments and preparations organised with simple printable tools.
          </p>
        </article>
        <article className="feature">
          <div className="iconbox">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M20 5c-2 0-3-2-7-2-5 0-9 4-9 9 0 6 4 9 9 9 4 0 7-3 7-7" />
              <path d="M9 12c2 2 4 2 6 0M16 7c2 1 3 3 3 5" />
            </svg>
          </div>
          <h3>
            Birth & aftercare
          </h3>
          <p>
            Explore labour preparation, breastfeeding basics and early postpartum recovery.
          </p>
        </article>
      </div>
    </div>
  </section>
  <section className="section preview-section" id="preview">
    <div className="wrap preview-grid">
      <div className="preview-copy">
        <span className="eyebrow">
          SEE BEFORE YOU CHOOSE
        </span>
        <h2>
          A beautiful guide you can
          <em style={{color: '#b64d79', fontWeight: '400'}}>
            actually use.
          </em>
        </h2>
        <p>
          Thoughtful pages, short explanations and familiar Indian examples make it easy to pick up the book whenever you have a question.
        </p>
        <ul>
          <li>
            Food guides with practical examples
          </li>
          <li>
            Weekly development and wellness pages
          </li>
          <li>
            Planning worksheets and reminders
          </li>
        </ul>
        <a className="btn secondary" href="#pricing">
          Get the guide · ₹49
          <span className="arrow">
            →
          </span>
        </a>
      </div>
      <div className="samples" aria-label="Sample pages from ebook">
        <button className="sample" type="button" aria-label="Open Healthy pregnancy plate sample" onClick={() => openSample({ src: "/images/sample-plate.webp", title: "Healthy pregnancy plate", alt: "Sample ebook page showing the healthy pregnancy plate" })}>
          <img src="/images/sample-plate.webp" alt="Sample ebook page showing the healthy pregnancy plate" loading="lazy" />
          <b>Healthy pregnancy plate</b>
          <small>Nutrition guide</small>
        </button>
        <button className="sample" type="button" aria-label="Open Everyday food planning sample" onClick={() => openSample({ src: "/images/sample-portions.webp", title: "Everyday food planning", alt: "Sample ebook page about how much to eat" })}>
          <img src="/images/sample-portions.webp" alt="Sample ebook page about how much to eat" loading="lazy" />
          <b>Everyday food planning</b>
          <small>Food guidance</small>
        </button>
        <button className="sample" type="button" aria-label="Open Personal pregnancy planner sample" onClick={() => openSample({ src: "/images/sample-planner.webp", title: "Personal pregnancy planner", alt: "Sample ebook page showing a personal pregnancy planner" })}>
          <img src="/images/sample-planner.webp" alt="Sample ebook page showing a personal pregnancy planner" loading="lazy" />
          <b>Personal pregnancy planner</b>
          <small>Planning worksheet</small>
        </button>
      </div>
    </div>
  </section>
  <section className="section" id="outline">
    <div className="wrap">
      <div className="sec-head">
        <span className="eyebrow">
          THE 40-WEEK JOURNEY
        </span>
        <h2>
          With you through
          <em style={{color: '#b64d79', fontWeight: '400'}}>
            every trimester.
          </em>
        </h2>
        <p>
          Organised around the questions and nutritional needs that change along the way.
        </p>
      </div>
      <div className="outline">
        <article>
          <span className="num">
            WEEKS 1–13
          </span>
          <h3>
            Getting started
          </h3>
          <p>
            Pregnancy basics, folate, early development, nausea, food safety and first visits.
          </p>
        </article>
        <article>
          <span className="num">
            WEEKS 14–27
          </span>
          <h3>
            Growing together
          </h3>
          <p>
            Protein, iron, calcium, baby movement, screening and everyday meal ideas.
          </p>
        </article>
        <article>
          <span className="num">
            WEEKS 28–40
          </span>
          <h3>
            Preparing for baby
          </h3>
          <p>
            Nutrition, comfort, movement awareness, birth preparation and postpartum care.
          </p>
        </article>
      </div>
    </div>
  </section>
  <section className="section how-section" id="how-it-works">
    <div className="wrap">
      <div className="sec-head">
        <span className="eyebrow">
          SIMPLE AND CLEAR
        </span>
        <h2>
          From payment to PDF,
          <em>
            without the wait.
          </em>
        </h2>
        <p>
          No account, no subscription and no waiting for a delivery.
        </p>
      </div>
      <div className="how-grid">
        <article className="how-step">
          <span className="how-num">
            1
          </span>
          <h3>
            Pay securely
          </h3>
          <p>
            Use UPI, a card or net banking through Razorpay. One payment, no recurring charge.
          </p>
        </article>
        <article className="how-step">
          <span className="how-num">
            2
          </span>
          <h3>
            Download instantly
          </h3>
          <p>
            Your secure download page opens the moment payment is confirmed. Read it on any device.
          </p>
        </article>
        <article className="how-step">
          <span className="how-num">
            3
          </span>
          <h3>
            Keep your backup link
          </h3>
          <p>
            We email the link too. It stays active for
            30 days and allows up to
            5 downloads.
          </p>
        </article>
      </div>
    </div>
  </section>
  <section className="section pricing" id="pricing">
    <div className="wrap">
      <div className="sec-head">
        <span className="eyebrow">
          ONE-TIME DIGITAL PURCHASE
        </span>
        <h2>
          One guide.
          <em style={{color: '#b64d79', fontWeight: '400'}}>
            Everything inside.
          </em>
        </h2>
        <p>
          A complete, week-by-week guide for the 40-week journey.
        </p>
      </div>
      <div className="pricing-grid" style={{gridTemplateColumns: 'repeat(1, minmax(0, 460px))', justifyContent: 'center'}}>
        <article className="plan featured">
          <h3>
            Pregnancy Nutrition Guide
          </h3>
          <p className="description">
            A calm, week-by-week nutrition guide for all 40 weeks of pregnancy.
          </p>
          <div className="price">
            ₹49
          </div>
          <p className="per" style={{textDecoration: 'line-through'}}>
            ₹599
          </p>
          <p className="per">
            One-time purchase · instant download
          </p>
          <ul>
            <li>
              140-page illustrated PDF guide
            </li>
            <li>
              40 weekly chapters, from week 1 to week 40
            </li>
            <li>
              Trimester-by-trimester nutrition guidance
            </li>
            <li>
              Simple Indian meal ideas and food lists
            </li>
            <li>
              Week-by-week baby development notes
            </li>
            <li>
              Appointment, symptom and preparation checklists
            </li>
            <li>
              Birth preparation and postpartum basics
            </li>
            <li>
              Printable planning pages
            </li>
            <li>
              Instant download after payment
            </li>
            <li>
              Read on phone, tablet or computer
            </li>
          </ul>
          <a className="btn  full" href="/checkout?plan=pregnancy-nutrition-guide">
            Get the guide
            <span className="arrow">
              →
            </span>
          </a>
        </article>
      </div>
      <div className="pricing-trust">
        <div className="guarantee-box">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
          <div>
            <strong>
              Download guarantee
            </strong>
            If you cannot access your files, write to us within 7 days and we will fix it or refund your order.
            <a href="/refund-policy">
              Read the refund policy
            </a>
            .
          </div>
        </div>
        <div className="payment-methods" aria-label="Payment methods accepted">
          <span className="pay-pill">
            UPI
          </span>
          <span className="pay-pill">
            Visa
          </span>
          <span className="pay-pill">
            Mastercard
          </span>
          <span className="pay-pill">
            RuPay
          </span>
          <span className="pay-pill">
            Net banking
          </span>
          <span className="pay-pill">
            Wallets
          </span>
          <span className="pay-pill razorpay">
            Razorpay
          </span>
        </div>
        <p className="pricing-note">
          Instant download ·
          30-day access ·
          5 downloads · Secure Razorpay · No subscription · Educational content, not medical advice
        </p>
      </div>
      <div className="support-card">
        <div>
          <strong>
            Need a hand before buying?
          </strong>
          <p>
            A real person replies Monday to Saturday, 10am–6pm IST.
          </p>
        </div>
        <div className="support-actions">
          <a className="support-link" href="mailto:support@trustexpertz.com">
            Email support
          </a>
          <a className="support-link secondary" href="/contact">
            Contact page
          </a>
        </div>
      </div>
    </div>
  </section>
  <section className="section" id="faq">
    <div className="wrap">
      <div className="sec-head">
        <span className="eyebrow">
          GOOD TO KNOW
        </span>
        <h2>
          Quick answers,
          <em style={{color: '#b64d79', fontWeight: '400'}}>
            no guesswork.
          </em>
        </h2>
      </div>
      <div className="faqs">
        <details>
          <summary>
            Is this a printed book or a PDF?
          </summary>
          <p>
            This is a digital PDF ebook, not a physical book. It can be viewed on a compatible phone, tablet or computer, and the planner pages can be printed at home.
          </p>
        </details>
        <details>
          <summary>
            Are the meal ideas suitable for Indian households?
          </summary>
          <p>
            Yes. The guide is built around familiar Indian foods such as dal, roti, rice, curd, vegetables, fruits and simple snacks. It includes vegetarian and non-vegetarian options. Always follow your healthcare provider&apos;s advice for personalised dietary needs.
          </p>
        </details>
        <details>
          <summary>
            What&apos;s included in the Pregnancy Nutrition Guide?
          </summary>
          <p>
            ₹49 for the complete Pregnancy Nutrition Guide: 140-page illustrated PDF guide, 40 weekly chapters, from week 1 to week 40, Trimester-by-trimester nutrition guidance, Simple Indian meal ideas and food lists, Week-by-week baby development notes. One-time purchase with instant access after payment.
          </p>
        </details>
        <details>
          <summary>
            How much does it cost?
          </summary>
          <p>
            Pregnancy Nutrition Guide is ₹49. One-time payment, no subscription.
          </p>
        </details>
        <details>
          <summary>
            Does this replace my doctor or dietitian?
          </summary>
          <p>
            No. This is general educational content, not a replacement for personal medical advice, diagnosis or treatment. Please discuss your individual nutrition and health with your doctor or dietitian.
          </p>
        </details>
        <details>
          <summary>
            How do I receive my PDF after purchase?
          </summary>
          <p>
            After payment, your secure download page opens immediately and we also email you the link. Your link stays active for 30 days and allows up to 5 downloads. You can request a fresh link any time from the download page.
          </p>
        </details>
        <details>
          <summary>
            What if I cannot download the guide?
          </summary>
          <p>
            Write to us within 7 days of purchase and we will help you get access. If we cannot fix the problem, we will refund your order. You can also request a fresh link any time from the download page.
          </p>
        </details>
        <details>
          <summary>
            Is the payment secure?
          </summary>
          <p>
            Yes. Payments are processed by Razorpay, which supports UPI, cards, net banking and wallets. Your card or bank details are handled by Razorpay and are never stored on our site.
          </p>
        </details>
      </div>
    </div>
  </section>
  <section className="final">
    <div className="wrap">
      <div className="finalbox">
        <div>
          <h2>
            One little guide for
            <br />
            a big, beautiful journey.
          </h2>
          <p>
            Explore nutrition, baby development and everyday pregnancy care in one place.
          </p>
        </div>
        <a href="#pricing" className="btn">
          Get the guide · ₹49
          <span className="arrow">
            →
          </span>
        </a>
      </div>
    </div>
  </section>
      </main>
      <SiteFooter />
      <div className="mobilebar">
        <div>
          <small>Pregnancy Nutrition Guide</small>
          <strong>
            <s className="mobilebar-was">₹599</s> ₹49
          </strong>
        </div>
        <a className="btn" href="#pricing">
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
