import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GoogleAnalytics } from "@/app/[locale]/_components/google-analytics";
import {
  createCookieConsent,
  saveCookieConsent,
} from "@/app/lib/cookie-consent";

vi.mock("next/navigation", () => ({ usePathname: () => "/es/blog/un-post" }));

const MEASUREMENT_ID = "G-TEST123456";

function googleScripts(): HTMLScriptElement[] {
  return [...document.querySelectorAll<HTMLScriptElement>("script[data-google-analytics]")];
}

beforeEach(() => {
  document.head.innerHTML = "";
  document.cookie = "jmmc-cookie-consent=; Path=/; Max-Age=0";
  delete (window as { dataLayer?: unknown[] }).dataLayer;
  delete (window as { gtag?: unknown }).gtag;
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("GoogleAnalytics consent gating", () => {
  it("loads nothing when no measurement id is configured, even with consent", () => {
    vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "");
    saveCookieConsent(createCookieConsent({ analytics: true, marketing: false }));
    render(<GoogleAnalytics />);
    expect(googleScripts()).toHaveLength(0);
  });

  it("makes zero Google requests without analytics consent, then loads on consent", () => {
    vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", MEASUREMENT_ID);
    render(<GoogleAnalytics />);
    expect(googleScripts()).toHaveLength(0);
    expect((window as { dataLayer?: unknown[] }).dataLayer).toBeUndefined();

    act(() => {
      saveCookieConsent(createCookieConsent({ analytics: true, marketing: false }));
    });

    const scripts = googleScripts();
    expect(scripts).toHaveLength(1);
    expect(scripts[0].src).toBe(
      `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`,
    );
    const dataLayer = (window as { dataLayer?: unknown[][] }).dataLayer ?? [];
    expect(dataLayer).toContainEqual([
      "config",
      MEASUREMENT_ID,
      {
        allow_ad_personalization_signals: false,
        allow_google_signals: false,
        send_page_view: false,
      },
    ]);
    expect(dataLayer.some((entry) => entry[0] === "event" && entry[1] === "page_view")).toBe(true);
  });

  it("disables GA when consent is revoked after loading", () => {
    vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", MEASUREMENT_ID);
    saveCookieConsent(createCookieConsent({ analytics: true, marketing: false }));
    render(<GoogleAnalytics />);
    expect(googleScripts()).toHaveLength(1);

    act(() => {
      saveCookieConsent(createCookieConsent({ analytics: false, marketing: false }));
    });

    expect(
      (window as unknown as Record<string, unknown>)[`ga-disable-${MEASUREMENT_ID}`],
    ).toBe(true);
    const dataLayer = (window as { dataLayer?: unknown[][] }).dataLayer ?? [];
    expect(dataLayer).toContainEqual(["consent", "update", { analytics_storage: "denied" }]);
  });
});
