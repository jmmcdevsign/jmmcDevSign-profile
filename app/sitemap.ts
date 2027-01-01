import type { MetadataRoute } from "next";
import { connection } from "next/server";

import { publicPostRepository } from "@/app/[locale]/blog/repositories/public-post-repository";
import { buildSitemapEntries } from "@/app/lib/seo";
import { readSupabaseRuntimeEnv } from "@/app/lib/supabase/env";

/**
 * Generated per request so a newly published post appears without a redeploy.
 * If Supabase is unavailable the static public routes still ship.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const { publishableKey, url } = readSupabaseRuntimeEnv();
  if (!url || !publishableKey) return buildSitemapEntries([]);

  try {
    return buildSitemapEntries(await publicPostRepository.listPublished());
  } catch (error) {
    console.error("[seo] Sitemap post listing failed; serving static routes.", error);
    return buildSitemapEntries([]);
  }
}
