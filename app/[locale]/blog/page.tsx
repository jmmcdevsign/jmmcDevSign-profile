import type { Metadata } from "next";
import Link from "@/app/components/site-link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { ServicesCtaBanner } from "@/app/[locale]/_components/service-packages";
import { localizedPostContent, type PostDraft } from "@/app/[locale]/blog/domain";
import { publicPostRepository } from "@/app/[locale]/blog/repositories/public-post-repository";
import { JsonLdScript } from "@/app/components/json-ld";
import { isLocale, localePath, type Locale } from "@/app/lib/i18n";
import { blogIndexJsonLd, blogIndexMetadata, breadcrumbJsonLd } from "@/app/lib/seo";
import { readSupabaseRuntimeEnv } from "@/app/lib/supabase/env";

type BlogIndexPageProps = {
  params: Promise<{ locale: string }>;
};

const copy = {
  en: {
    back: "[ BACK TO PORTFOLIO ]",
    dateLocale: "en-GB",
    empty: "No posts published yet.",
    eyebrow: "{ BLOG // DEVELOPMENT AND TECHNOLOGY }",
    heading: "Development and technology blog",
    intro:
      "Posts by Juanma Molins on frontend development, Angular, React, Next.js, design systems, UX and applied artificial intelligence for product teams.",
    read: "[ READ POST ]",
  },
  es: {
    back: "[ VOLVER AL PORTFOLIO ]",
    dateLocale: "es-ES",
    empty: "Todavía no hay publicaciones.",
    eyebrow: "{ BLOG // DESARROLLO Y TECNOLOGÍA }",
    heading: "Blog de desarrollo y tecnología",
    intro:
      "Publicaciones de Juanma Molins sobre desarrollo frontend, Angular, React, Next.js, design systems, UX e inteligencia artificial aplicada a producto.",
    read: "[ LEER PUBLICACIÓN ]",
  },
} as const;

export async function generateMetadata({ params }: BlogIndexPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return blogIndexMetadata(locale);
}

async function loadPublishedPosts(): Promise<readonly PostDraft[]> {
  const { publishableKey, url } = readSupabaseRuntimeEnv();
  if (!url || !publishableKey) return [];
  try {
    return await publicPostRepository.listPublished();
  } catch (error) {
    console.error("[blog] Publication index could not be loaded.", error);
    return [];
  }
}

function formatDate(locale: Locale, value?: string): string | null {
  if (!value) return null;
  const timestamp = Date.parse(value);
  if (Number.isNaN(timestamp)) return null;
  return new Intl.DateTimeFormat(copy[locale].dateLocale, { dateStyle: "long", timeZone: "UTC" }).format(timestamp);
}

/**
 * Indexable archive at /{locale}/blog: every published post gets a crawlable
 * internal link from a stable URL, complementing the home #blog section.
 */
export default async function BlogIndexPage({ params }: BlogIndexPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  await connection();
  const posts = await loadPublishedPosts();
  const labels = copy[locale];

  return (
    <main className="bg-surface px-margin py-space-2xl sm:px-margin-tablet lg:px-margin-desktop">
      <JsonLdScript data={blogIndexJsonLd(locale, posts)} />
      <JsonLdScript
        data={breadcrumbJsonLd([
          { name: locale === "es" ? "Inicio" : "Home", path: `/${locale}` },
          { name: "Blog", path: `/${locale}/blog` },
        ])}
      />
      <div className="mx-auto grid w-full max-w-[var(--layout-content-max)] gap-space-xl">
        <header className="grid gap-space-md border-b border-border pb-space-xl">
          <Link className="font-mono text-mono-code uppercase text-primary hover:text-accent" href={`/${locale}/`}>
            {labels.back}
          </Link>
          <p className="font-mono text-mono-code uppercase tracking-[0.16em] text-accent">{labels.eyebrow}</p>
          <h1 className="max-w-5xl font-headline text-display-hero-mobile uppercase leading-[0.92] tracking-[-0.03em] text-primary lg:text-display-hero">
            {labels.heading}
          </h1>
          <p className="max-w-3xl text-body-lg text-on-surface-variant">{labels.intro}</p>
        </header>

        {posts.length === 0 ? (
          <p className="text-body-lg text-on-surface-variant">{labels.empty}</p>
        ) : (
          <ol className="grid gap-space-lg">
            {posts.map((post) => {
              const content = localizedPostContent(post, locale);
              const date = formatDate(locale, post.publishedAt);
              return (
                <li className="border border-border bg-surface-high p-space-md sm:p-space-lg" key={post.id}>
                  <article className="grid gap-space-sm">
                    <p className="font-mono text-mono-code uppercase text-on-surface-variant">
                      {`{ ${content.category} }`}
                      {date ? ` · ${date}` : ""}
                    </p>
                    <h2 className="font-headline text-headline-md uppercase text-primary">
                      <Link className="hover:text-accent" href={localePath(`/blog/${post.slug}`, locale)}>
                        {content.title}
                      </Link>
                    </h2>
                    <p className="max-w-3xl text-body-md text-on-surface-variant">{content.excerpt}</p>
                    <Link
                      className="font-mono text-mono-code uppercase text-primary underline underline-offset-4 hover:text-accent"
                      href={localePath(`/blog/${post.slug}`, locale)}
                    >
                      {labels.read}
                    </Link>
                  </article>
                </li>
              );
            })}
          </ol>
        )}

        <ServicesCtaBanner locale={locale} />
      </div>
    </main>
  );
}
