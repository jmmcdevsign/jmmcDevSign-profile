"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { isExcludedPath } from "@/app/lib/analytics";
import {
  COOKIE_CONSENT_CHANGED_EVENT,
  analyticsConsentAccepted,
} from "@/app/lib/cookie-consent";
import { gaMeasurementId } from "@/app/lib/google";

type GtagWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  [key: `ga-disable-${string}`]: boolean | undefined;
};

/**
 * Google Analytics 4, strictly opt-in:
 * - Without NEXT_PUBLIC_GA_MEASUREMENT_ID nothing renders and no Google
 *   request is made.
 * - With an id but without analytics cookie consent (or with Do Not Track /
 *   Global Privacy Control) the gtag script is never injected: zero requests
 *   to Google.
 * - Only after consent is the script appended, with advertising signals off,
 *   and page views are sent manually per route change. Revoking consent sets
 *   ga-disable and Consent Mode denied so no further hits are sent.
 */
export function GoogleAnalytics() {
  const pathname = usePathname();
  const loaded = useRef(false);
  const lastPageview = useRef<string | null>(null);

  useEffect(() => {
    const measurementId = gaMeasurementId();
    if (!measurementId || !pathname || isExcludedPath(pathname)) return;

    const win = window as unknown as GtagWindow;
    const disableKey = `ga-disable-${measurementId}` as const;

    const sendPageview = () => {
      if (!analyticsConsentAccepted() || lastPageview.current === pathname) return;
      lastPageview.current = pathname;
      win.gtag?.("event", "page_view", {
        page_location: window.location.href,
        page_path: pathname,
        page_title: document.title,
      });
    };

    const load = () => {
      if (!analyticsConsentAccepted()) return;
      win[disableKey] = false;
      if (!loaded.current) {
        loaded.current = true;
        win.dataLayer = win.dataLayer ?? [];
        win.gtag = (...args: unknown[]) => {
          win.dataLayer?.push(args);
        };
        win.gtag("consent", "default", {
          ad_personalization: "denied",
          ad_storage: "denied",
          ad_user_data: "denied",
          analytics_storage: "granted",
        });
        win.gtag("js", new Date());
        win.gtag("config", measurementId, {
          allow_ad_personalization_signals: false,
          allow_google_signals: false,
          send_page_view: false,
        });
        const script = document.createElement("script");
        script.async = true;
        script.dataset.googleAnalytics = measurementId;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
        document.head.appendChild(script);
      } else {
        win.gtag?.("consent", "update", { analytics_storage: "granted" });
      }
      sendPageview();
    };

    const onConsentChanged = () => {
      if (analyticsConsentAccepted()) {
        load();
      } else if (loaded.current) {
        win[disableKey] = true;
        win.gtag?.("consent", "update", { analytics_storage: "denied" });
        lastPageview.current = null;
      }
    };

    load();
    window.addEventListener(COOKIE_CONSENT_CHANGED_EVENT, onConsentChanged);
    return () => window.removeEventListener(COOKIE_CONSENT_CHANGED_EVENT, onConsentChanged);
  }, [pathname]);

  return null;
}
