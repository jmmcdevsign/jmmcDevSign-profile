import { afterEach, describe, expect, it, vi } from "vitest";

import { gaMeasurementId, googleSiteVerification, googleVerificationMetadata } from "@/app/lib/google";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("google environment configuration", () => {
  it("renders no verification meta and no GA id when the variables are unset", () => {
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION", "");
    vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "");
    expect(googleSiteVerification()).toBeUndefined();
    expect(googleVerificationMetadata()).toBeUndefined();
    expect(gaMeasurementId()).toBeUndefined();
  });

  it("accepts a Search Console token and a GA4 measurement id from the environment", () => {
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION", "abcDEF123_-token");
    vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "g-abc123xyz9");
    expect(googleVerificationMetadata()).toEqual({ google: "abcDEF123_-token" });
    expect(gaMeasurementId()).toBe("G-ABC123XYZ9");
  });

  it("rejects malformed values instead of emitting broken tags", () => {
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION", '"><script>');
    vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "UA-123456-1");
    expect(googleSiteVerification()).toBeUndefined();
    expect(gaMeasurementId()).toBeUndefined();
  });
});
