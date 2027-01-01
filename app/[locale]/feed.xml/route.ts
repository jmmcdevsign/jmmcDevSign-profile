import { connection } from "next/server";

import { publicPostRepository } from "@/app/[locale]/blog/repositories/public-post-repository";
import { isLocale } from "@/app/lib/i18n";
import { buildRssFeed } from "@/app/lib/seo";
import { readSupabaseRuntimeEnv } from "@/app/lib/supabase/env";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string }> },
): Promise<Response> {
  const { locale } = await params;
  if (!isLocale(locale)) return new Response("Not found", { status: 404 });
  await connection();

  const { publishableKey, url } = readSupabaseRuntimeEnv();
  let posts: Awaited<ReturnType<typeof publicPostRepository.listPublished>> = [];
  if (url && publishableKey) {
    try {
      posts = await publicPostRepository.listPublished();
    } catch (error) {
      console.error("[seo] RSS post listing failed; serving an empty feed.", error);
    }
  }

  return new Response(buildRssFeed(posts, locale), {
    headers: {
      "cache-control": "public, max-age=3600, s-maxage=3600",
      "content-type": "application/rss+xml; charset=utf-8",
    },
  });
}
