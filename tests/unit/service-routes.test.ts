import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";

import { proxy } from "@/proxy";

vi.mock("@/app/lib/supabase/env", () => ({
  readSupabaseRuntimeEnv: () => ({}),
}));

describe("service routes before streaming", () => {
  it.each([
    "/en/services/auditoria-frontend-ux/demo",
    "/es/services/design-system/demo",
    "/es/servicios/unknown/",
    "/es/servicios/unknown/demo",
    "/en/servicios",
  ])("returns an HTTP 404 for %s", async (path) => {
    const response = await proxy(new NextRequest(new URL(path, "https://example.com")));
    expect(response.status).toBe(404);
    expect(response.headers.get("x-middleware-rewrite")).toBe("https://example.com/_not-found");
  });

  it.each([
    "/es/servicios",
    "/en/services/",
    "/es/servicios/ia-automatizacion",
    "/en/services/ai-automation/demo?test=1",
    "/es/servicios/sistema-full-stack/demo/",
    "/en/demos/agent-builder",
  ])("keeps %s accessible without a rewrite", async (path) => {
    const response = await proxy(new NextRequest(new URL(path, "https://example.com")));
    expect(response.status).toBe(200);
    expect(response.headers.has("x-middleware-rewrite")).toBe(false);
  });
});
