"use client";

import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import {
  META_PIXEL_ID,
  getMetaConsent,
  metaTrack,
  setMetaConsent,
  type MetaConsent,
} from "@/lib/meta-pixel";

export const CLARITY_PROJECT_ID = "zke0nohibr";

function MetaPixelPageView() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const first = useRef(true);

  useEffect(() => {
    // Initial PageView comes from the bootstrap script; track SPA navigations only.
    if (first.current) {
      first.current = false;
      return;
    }
    if (getMetaConsent() !== "granted") return;
    metaTrack("PageView");
  }, [pathname, searchParams]);

  return null;
}

function CookieSettingsPanel() {
  const [open, setOpen] = useState(false);
  const [consent, setConsent] = useState<MetaConsent>("granted");

  useEffect(() => {
    setConsent(getMetaConsent());
    const openPanel = () => setOpen(true);
    window.addEventListener("hp-open-cookies", openPanel);
    return () => window.removeEventListener("hp-open-cookies", openPanel);
  }, []);

  if (!open) return null;

  return (
    <div className="cookie-panel" role="dialog" aria-label="Cookie settings">
      <div className="cookie-panel-card">
        <h2>Cookie &amp; ad measurement</h2>
        <p>
          We use essential cookies for checkout, Meta Pixel for ads, and Microsoft Clarity for
          session analytics to improve the store. Measurement is on by default. You can turn it off
          anytime.
        </p>
        <div className="cookie-panel-actions">
          <button
            type="button"
            className="btn"
            onClick={() => {
              setMetaConsent("granted");
              setConsent("granted");
              setOpen(false);
              window.location.reload();
            }}
          >
            Allow measurement
          </button>
          <button
            type="button"
            className="btn secondary"
            onClick={() => {
              setMetaConsent("denied");
              setConsent("denied");
              setOpen(false);
              window.location.reload();
            }}
          >
            Essential only
          </button>
        </div>
        <p className="fine">Current: {consent === "granted" ? "measurement on" : "essential only"}</p>
        <button type="button" className="cookie-close" onClick={() => setOpen(false)}>
          Close
        </button>
      </div>
    </div>
  );
}

export function MetaPixel() {
  const [allowed, setAllowed] = useState(true);

  useEffect(() => {
    const sync = () => setAllowed(getMetaConsent() === "granted");
    sync();
    window.addEventListener("hp-meta-consent", sync);
    return () => window.removeEventListener("hp-meta-consent", sync);
  }, []);

  return (
    <>
      {allowed ? (
        <>
          <Script id="meta-pixel" strategy="afterInteractive">{`
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${META_PIXEL_ID}');
fbq('track', 'PageView');
`}</Script>
          <Script id="microsoft-clarity" strategy="afterInteractive">{`
(function(c,l,a,r,i,t,y){
  c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
  t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
  y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
})(window, document, "clarity", "script", "${CLARITY_PROJECT_ID}");
`}</Script>
          <noscript>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              height="1"
              width="1"
              style={{ display: "none" }}
              src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
              alt=""
            />
          </noscript>
          <Suspense fallback={null}>
            <MetaPixelPageView />
          </Suspense>
        </>
      ) : null}
      <CookieSettingsPanel />
    </>
  );
}
