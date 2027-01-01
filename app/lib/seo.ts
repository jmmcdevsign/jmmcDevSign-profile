import type { Metadata, MetadataRoute } from "next";

import { localizedPostContent, type PostDraft } from "@/app/[locale]/blog/domain";
import type { Locale } from "@/app/lib/i18n";
import { legalPath, type LegalPageKey } from "@/app/lib/legal-paths";
import type { ServicePackageDetail } from "@/app/lib/service-package-details";
import { formatPackagePrice, servicePackages, type ServicePackage } from "@/app/lib/service-packages";
import { serviceDemoIntro } from "@/app/lib/service-demo-intro";
import { servicesFaqs } from "@/app/lib/services-faq";
import { serviceDemoPath, servicePackagePath, servicesPath } from "@/app/lib/services-paths";

/**
 * Canonical origin for every public URL. jmmcdevsign.com is the primary domain
 * and the only one that publishes since 2026-12-22; jmmcdevsign.es stays
 * reachable, so canonicals and hreflang must always point at the .com even
 * when the page is served from the .es. This is deliberately independent from
 * NEXT_PUBLIC_SITE_URL, which also drives auth redirects.
 */
export const SITE_ORIGIN = "https://www.jmmcdevsign.com";
export const SITE_NAME = "JMMC DevSign";
export const AUTHOR_NAME = "Juanma Molins";
export const AUTHOR_JOB_TITLE = "Senior Frontend Developer & UX Engineer";

const PERSON_ID = `${SITE_ORIGIN}/#person`;
const WEBSITE_ID = `${SITE_ORIGIN}/#website`;
const DEFAULT_OG_IMAGE = "/opengraph-image";
const PORTRAIT_IMAGE = "/assets/landing/Retrato.png";

export function absoluteUrl(pathOrUrl: string): string {
  return new URL(pathOrUrl, SITE_ORIGIN).toString();
}

export type LocalizedPaths = Record<Locale, string>;

/** Canonical for the current locale plus hreflang es/en/x-default (es). */
export function localizedAlternates(locale: Locale, paths: LocalizedPaths): NonNullable<Metadata["alternates"]> {
  return {
    canonical: absoluteUrl(paths[locale]),
    languages: {
      es: absoluteUrl(paths.es),
      en: absoluteUrl(paths.en),
      "x-default": absoluteUrl(paths.es),
    },
  };
}

const OG_LOCALES: Record<Locale, string> = { es: "es_ES", en: "en_GB" };

type PageMetadataInput = {
  locale: Locale;
  title: string;
  description: string;
  paths: LocalizedPaths;
  type?: "website" | "article" | "profile";
  image?: { url: string; alt: string; width?: number; height?: number };
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  tags?: string[];
  section?: string;
};

/** Unique title/description, canonical .com, hreflang, Open Graph and Twitter. */
export function pageMetadata(input: PageMetadataInput): Metadata {
  const canonical = absoluteUrl(input.paths[input.locale]);
  const image = input.image ?? { alt: `${AUTHOR_NAME} — ${AUTHOR_JOB_TITLE}`, height: 630, url: DEFAULT_OG_IMAGE, width: 1200 };
  const imageUrl = absoluteUrl(image.url);

  return {
    alternates: localizedAlternates(input.locale, input.paths),
    authors: [{ name: AUTHOR_NAME, url: absoluteUrl(`/${input.locale}`) }],
    creator: AUTHOR_NAME,
    description: input.description,
    openGraph: {
      alternateLocale: [OG_LOCALES[input.locale === "es" ? "en" : "es"]],
      ...(input.authors ? { authors: input.authors } : {}),
      description: input.description,
      images: [{ alt: image.alt, ...(image.height ? { height: image.height } : {}), url: imageUrl, ...(image.width ? { width: image.width } : {}) }],
      locale: OG_LOCALES[input.locale],
      ...(input.modifiedTime ? { modifiedTime: input.modifiedTime } : {}),
      ...(input.publishedTime ? { publishedTime: input.publishedTime } : {}),
      ...(input.section ? { section: input.section } : {}),
      siteName: SITE_NAME,
      ...(input.tags ? { tags: input.tags } : {}),
      title: input.title,
      type: input.type ?? "website",
      url: canonical,
    },
    robots: {
      follow: true,
      googleBot: { follow: true, index: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
      index: true,
    },
    title: input.title,
    twitter: {
      card: "summary_large_image",
      description: input.description,
      images: [{ alt: image.alt, url: imageUrl }],
      title: input.title,
    },
  };
}

/** Private surfaces (login, editor, admin): crawlable so the noindex is seen. */
export function privateMetadata(title: string): Metadata {
  return {
    robots: { follow: false, googleBot: { follow: false, index: false }, index: false },
    title,
  };
}

const HOME_COPY: Record<Locale, { title: string; description: string }> = {
  es: {
    title: `${AUTHOR_NAME} | ${AUTHOR_JOB_TITLE} — servicios desde 490 €`,
    description:
      "Senior Frontend Developer & UX Engineer en Madrid y remoto (Angular, React, Next.js). Auditoría frontend y UX por 490 €, design system desde 2.900 € e IA desde 1.900 €: mira paquetes y reserva online.",
  },
  en: {
    title: `${AUTHOR_NAME} | ${AUTHOR_JOB_TITLE} — services from €490`,
    description:
      "Senior Frontend Developer & UX Engineer based in Madrid, working remote (Angular, React, Next.js). Frontend & UX audit for €490, design system from €2,900, AI from €1,900: see packages and book online.",
  },
};

export function homeMetadata(locale: Locale): Metadata {
  const metadata = pageMetadata({
    ...HOME_COPY[locale],
    locale,
    paths: { en: "/en", es: "/es" },
    type: "profile",
  });
  return {
    ...metadata,
    alternates: {
      ...metadata.alternates,
      types: { "application/rss+xml": [{ title: `${SITE_NAME} — Blog`, url: absoluteUrl(`/${locale}/feed.xml`) }] },
    },
  };
}

const BLOG_INDEX_COPY: Record<Locale, { title: string; description: string }> = {
  es: {
    title: `Blog de desarrollo y tecnología | ${AUTHOR_NAME}`,
    description:
      "Publicaciones de Juanma Molins sobre desarrollo frontend, Angular, React, Next.js, design systems, UX e inteligencia artificial aplicada a producto.",
  },
  en: {
    title: `Development and technology blog | ${AUTHOR_NAME}`,
    description:
      "Posts by Juanma Molins on frontend development, Angular, React, Next.js, design systems, UX and applied artificial intelligence for product teams.",
  },
};

export function blogIndexMetadata(locale: Locale): Metadata {
  const metadata = pageMetadata({
    ...BLOG_INDEX_COPY[locale],
    locale,
    paths: { en: "/en/blog", es: "/es/blog" },
  });
  return {
    ...metadata,
    alternates: {
      ...metadata.alternates,
      types: { "application/rss+xml": [{ title: `${SITE_NAME} — Blog`, url: absoluteUrl(`/${locale}/feed.xml`) }] },
    },
  };
}

export const DEMO_SLUGS = [
  "agent-builder",
  "leads-workflow",
  "lead-qualification",
  "orders-realtime",
  "business-backoffice",
] as const;
export type DemoSlug = (typeof DEMO_SLUGS)[number];

const DEMO_COPY: Record<DemoSlug, Record<Locale, { title: string; description: string }>> = {
  "agent-builder": {
    en: {
      description: "Interactive demo by Juanma Molins: conversational agent builder with memory, tool calling and strict schema validation.",
      title: `Agent builder demo | ${SITE_NAME}`,
    },
    es: {
      description: "Demo interactiva de Juanma Molins: constructor de agentes conversacionales con memoria, tool-calling y validación estricta de esquemas.",
      title: `Demo constructor de agentes | ${SITE_NAME}`,
    },
  },
  "business-backoffice": {
    en: {
      description: "Interactive demo by Juanma Molins: business management backoffice with commercial metrics and operations.",
      title: `Business backoffice demo | ${SITE_NAME}`,
    },
    es: {
      description: "Demo interactiva de Juanma Molins: gestión empresarial con métricas y operaciones comerciales.",
      title: `Demo gestión empresarial | ${SITE_NAME}`,
    },
  },
  "lead-qualification": {
    en: {
      description: "Interactive demo by Juanma Molins: lead qualification and commercial prioritisation surface.",
      title: `Lead qualification demo | ${SITE_NAME}`,
    },
    es: {
      description: "Demo interactiva de Juanma Molins: cualificación de leads y priorización comercial.",
      title: `Demo cualificación de leads | ${SITE_NAME}`,
    },
  },
  "leads-workflow": {
    en: {
      description: "Interactive demo by Juanma Molins: lead workflow states and transitions for sales teams.",
      title: `Leads workflow demo | ${SITE_NAME}`,
    },
    es: {
      description: "Demo interactiva de Juanma Molins: flujo de leads con estados y transiciones comerciales.",
      title: `Demo flujo de leads | ${SITE_NAME}`,
    },
  },
  "orders-realtime": {
    en: {
      description: "Interactive demo by Juanma Molins: real-time orders and operations events.",
      title: `Real-time orders demo | ${SITE_NAME}`,
    },
    es: {
      description: "Demo interactiva de Juanma Molins: pedidos en tiempo real y eventos de operación.",
      title: `Demo pedidos en tiempo real | ${SITE_NAME}`,
    },
  },
};

export function demosIndexMetadata(locale: Locale): Metadata {
  return pageMetadata({
    description:
      locale === "es"
        ? "Demos interactivas de Juanma Molins: agentes, flujos de leads, cualificación comercial, pedidos en tiempo real y gestión empresarial."
        : "Interactive demos by Juanma Molins: agents, lead workflows, commercial qualification, real-time orders and business backoffice.",
    locale,
    paths: { en: "/en/demos", es: "/es/demos" },
    title: locale === "es" ? `Demos interactivas | ${AUTHOR_NAME}` : `Interactive demos | ${AUTHOR_NAME}`,
  });
}

export function demoMetadata(locale: Locale, slug: DemoSlug): Metadata {
  return pageMetadata({
    ...DEMO_COPY[slug][locale],
    locale,
    paths: { en: `/en/demos/${slug}`, es: `/es/demos/${slug}` },
  });
}

const SERVICES_COPY: Record<Locale, { title: string; description: string }> = {
  en: {
    description:
      "Hire fixed-scope frontend & UX packages: audit €490 (closed price), AI automation from €1,900, design system from €2,900, full-stack system from €4,900. Scope and price in writing — book online.",
    title: `Frontend & UX services from €490 | ${AUTHOR_NAME}`,
  },
  es: {
    description:
      "Contrata paquetes frontend y UX de alcance cerrado: auditoría 490 € (precio cerrado), IA desde 1.900 €, design system desde 2.900 € y full stack desde 4.900 €. Alcance y precio por escrito: reserva online.",
    title: `Servicios frontend y UX desde 490 € | ${AUTHOR_NAME}`,
  },
};

export function servicesMetadata(locale: Locale): Metadata {
  return pageMetadata({
    ...SERVICES_COPY[locale],
    locale,
    paths: { en: servicesPath("en"), es: servicesPath("es") },
  });
}

/** Detail page metadata per package, with its price in title and description. */
export function servicePackageMetadata(locale: Locale, servicePackage: ServicePackage): Metadata {
  const copy = servicePackage.copy[locale];
  const price = formatPackagePrice(servicePackage, locale);
  const priceKind =
    servicePackage.priceKind === "fixed"
      ? locale === "es"
        ? "precio cerrado"
        : "fixed price"
      : locale === "es"
        ? "alcance y precio"
        : "scope and price";
  const description =
    locale === "es"
      ? `${copy.name} (${price}, ${copy.duration}): ${copy.tagline}. Alcance, entregables, proceso, plazos y preguntas frecuentes. Reserva online: respuesta en 48 h laborables.`
      : `${copy.name} (${price}, ${copy.duration}): ${copy.tagline}. Scope, deliverables, process, timeline and FAQ. Book online: reply within 48 working hours.`;
  return pageMetadata({
    description,
    locale,
    paths: {
      en: servicePackagePath("en", servicePackage.id),
      es: servicePackagePath("es", servicePackage.id),
    },
    title: `${copy.name} — ${price}, ${priceKind} | ${AUTHOR_NAME}`,
  });
}

export function serviceDemoMetadata(locale: Locale, servicePackage: ServicePackage): Metadata {
  const { id, copy } = servicePackage;
  return pageMetadata({
    locale,
    title: `Demo · ${copy[locale].name} | ${SITE_NAME}`,
    description: serviceDemoIntro[id][locale],
    paths: { es: serviceDemoPath("es", id), en: serviceDemoPath("en", id) },
  });
}

export function legalSeoMetadata(locale: Locale, key: LegalPageKey, title: string, description: string): Metadata {
  return pageMetadata({
    description,
    locale,
    paths: { en: legalPath("en", key), es: legalPath("es", key) },
    title,
  });
}

/* ------------------------------------------------------------------ */
/* Sitemap                                                             */
/* ------------------------------------------------------------------ */

type SitemapEntry = MetadataRoute.Sitemap[number];

function sitemapEntry(
  paths: LocalizedPaths,
  options: Pick<SitemapEntry, "changeFrequency" | "lastModified" | "priority">,
): SitemapEntry[] {
  return (["es", "en"] as const).map((locale) => ({
    alternates: {
      languages: {
        en: absoluteUrl(paths.en),
        es: absoluteUrl(paths.es),
        "x-default": absoluteUrl(paths.es),
      },
    },
    url: absoluteUrl(paths[locale]),
    ...options,
  }));
}

/**
 * Public, indexable URLs only: home, blog index, posts, demos and legal
 * pages in ES/EN. Login, editor and admin never enter the sitemap.
 */
export function buildSitemapEntries(posts: readonly PostDraft[]): MetadataRoute.Sitemap {
  const entries: SitemapEntry[] = [
    ...sitemapEntry({ en: "/en", es: "/es" }, { changeFrequency: "weekly", priority: 1 }),
    ...sitemapEntry({ en: "/en/blog", es: "/es/blog" }, { changeFrequency: "weekly", priority: 0.9 }),
    ...sitemapEntry(
      { en: servicesPath("en"), es: servicesPath("es") },
      { changeFrequency: "monthly", priority: 0.9 },
    ),
    ...servicePackages.flatMap((servicePackage) =>
      sitemapEntry(
        { en: servicePackagePath("en", servicePackage.id), es: servicePackagePath("es", servicePackage.id) },
        { changeFrequency: "monthly", priority: 0.8 },
      ),
    ),
    ...servicePackages.flatMap(({ id }) =>
      sitemapEntry(
        { en: serviceDemoPath("en", id), es: serviceDemoPath("es", id) },
        { changeFrequency: "monthly", priority: 0.6 },
      ),
    ),
    ...sitemapEntry({ en: "/en/demos", es: "/es/demos" }, { changeFrequency: "monthly", priority: 0.7 }),
    ...DEMO_SLUGS.flatMap((slug) =>
      sitemapEntry({ en: `/en/demos/${slug}`, es: `/es/demos/${slug}` }, { changeFrequency: "monthly", priority: 0.6 }),
    ),
    ...(["legalNotice", "privacy", "cookies"] as const).flatMap((key) =>
      sitemapEntry({ en: legalPath("en", key), es: legalPath("es", key) }, { changeFrequency: "yearly", priority: 0.3 }),
    ),
  ];

  for (const post of posts) {
    if (post.status !== "published") continue;
    const lastModified = post.updatedAt || post.publishedAt;
    entries.push(
      ...sitemapEntry(
        { en: `/en/blog/${post.slug}`, es: `/es/blog/${post.slug}` },
        {
          changeFrequency: "monthly",
          ...(lastModified ? { lastModified: new Date(lastModified) } : {}),
          priority: 0.8,
        },
      ),
    );
  }

  return entries;
}

/* ------------------------------------------------------------------ */
/* RSS                                                                 */
/* ------------------------------------------------------------------ */

export function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function buildRssFeed(posts: readonly PostDraft[], locale: Locale): string {
  const copy = BLOG_INDEX_COPY[locale];
  const items = posts
    .filter((post) => post.status === "published")
    .map((post) => {
      const content = localizedPostContent(post, locale);
      const url = absoluteUrl(`/${locale}/blog/${post.slug}`);
      const pubDate = post.publishedAt ? new Date(post.publishedAt).toUTCString() : null;
      return [
        "    <item>",
        `      <title>${escapeXml(content.title)}</title>`,
        `      <link>${escapeXml(url)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
        `      <description>${escapeXml(content.excerpt)}</description>`,
        `      <category>${escapeXml(content.category)}</category>`,
        ...(pubDate ? [`      <pubDate>${pubDate}</pubDate>`] : []),
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(copy.title)}</title>`,
    `    <link>${escapeXml(absoluteUrl(`/${locale}/blog`))}</link>`,
    `    <description>${escapeXml(copy.description)}</description>`,
    `    <language>${locale === "es" ? "es-ES" : "en-GB"}</language>`,
    `    <atom:link href="${escapeXml(absoluteUrl(`/${locale}/feed.xml`))}" rel="self" type="application/rss+xml" />`,
    items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}

/* ------------------------------------------------------------------ */
/* JSON-LD                                                             */
/* ------------------------------------------------------------------ */

export type JsonLd = Record<string, unknown>;

/** Serialize for a <script type="application/ld+json"> without XSS break-out. */
export function serializeJsonLd(data: JsonLd): string {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}

function personJsonLd(): JsonLd {
  return {
    "@id": PERSON_ID,
    "@type": "Person",
    address: { "@type": "PostalAddress", addressCountry: "ES", addressLocality: "Madrid" },
    alternateName: "JMMC",
    email: "hola@jmmcdevsign.com",
    image: absoluteUrl(PORTRAIT_IMAGE),
    jobTitle: AUTHOR_JOB_TITLE,
    knowsAbout: [
      "Angular",
      "React",
      "Next.js",
      "TypeScript",
      "Design systems",
      "Storybook",
      "UX engineering",
      "Web accessibility",
      "Frontend performance",
    ],
    name: AUTHOR_NAME,
    sameAs: [
      "https://github.com/jmmcdevsign",
      "https://www.linkedin.com/in/jmmcdevsign",
      "https://www.youtube.com/@jmmcdevsign",
    ],
    url: absoluteUrl("/es"),
  };
}

/** Site-wide graph rendered once in the root layout. */
export function siteJsonLd(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@graph": [
      personJsonLd(),
      {
        "@id": WEBSITE_ID,
        "@type": "WebSite",
        alternateName: "jmmcdevsign.com",
        author: { "@id": PERSON_ID },
        inLanguage: ["es", "en"],
        name: SITE_NAME,
        publisher: { "@id": PERSON_ID },
        url: SITE_ORIGIN,
      },
    ],
  };
}

export function profilePageJsonLd(locale: Locale): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    inLanguage: locale,
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: { "@id": PERSON_ID },
    name: HOME_COPY[locale].title,
    url: absoluteUrl(`/${locale}`),
  };
}

export function breadcrumbJsonLd(items: ReadonlyArray<{ name: string; path: string }>): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      item: absoluteUrl(item.path),
      name: item.name,
      position: index + 1,
    })),
  };
}

export function blogIndexJsonLd(locale: Locale, posts: readonly PostDraft[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    author: { "@id": PERSON_ID },
    blogPost: posts
      .filter((post) => post.status === "published")
      .map((post) => ({
        "@type": "BlogPosting",
        headline: localizedPostContent(post, locale).title,
        url: absoluteUrl(`/${locale}/blog/${post.slug}`),
      })),
    description: BLOG_INDEX_COPY[locale].description,
    inLanguage: locale,
    isPartOf: { "@id": WEBSITE_ID },
    name: BLOG_INDEX_COPY[locale].title,
    url: absoluteUrl(`/${locale}/blog`),
  };
}

const YOUTUBE_EMBED_PATTERN =
  /::youtube\[([A-Za-z0-9_-]{6,20})\]|https?:\/\/(?:(?:www\.|m\.)?youtube(?:-nocookie)?\.com\/(?:shorts\/|watch\?v=|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,20})/giu;

/** Unique YouTube video ids embedded in a post body, in order of appearance. */
export function extractYouTubeVideoIds(markdown: string): string[] {
  const ids: string[] = [];
  for (const match of markdown.matchAll(YOUTUBE_EMBED_PATTERN)) {
    const id = match[1] ?? match[2];
    if (id && !ids.includes(id)) ids.push(id);
  }
  return ids;
}

type BlogPostJsonLdInput = {
  locale: Locale;
  post: PostDraft;
  coverSrc?: string;
};

/** BlogPosting plus a VideoObject per embedded YouTube video. */
export function blogPostJsonLd({ locale, post, coverSrc }: BlogPostJsonLdInput): JsonLd {
  const content = localizedPostContent(post, locale);
  const url = absoluteUrl(`/${locale}/blog/${post.slug}`);
  const videos = post.publishedAt
    ? extractYouTubeVideoIds(content.bodyMarkdown).map((videoId) => ({
        "@type": "VideoObject",
        contentUrl: `https://www.youtube.com/watch?v=${videoId}`,
        description: content.excerpt,
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
        name: content.title,
        thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        uploadDate: post.publishedAt,
      }))
    : [];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        articleSection: content.category,
        author: { "@id": PERSON_ID, "@type": "Person", name: AUTHOR_NAME },
        ...(post.publishedAt ? { datePublished: post.publishedAt } : {}),
        dateModified: post.updatedAt || post.publishedAt,
        description: content.excerpt,
        headline: content.title,
        image: absoluteUrl(coverSrc ?? DEFAULT_OG_IMAGE),
        inLanguage: locale,
        isAccessibleForFree: true,
        isPartOf: { "@id": WEBSITE_ID },
        keywords: content.tags.join(", "),
        license: "https://creativecommons.org/licenses/by/4.0/",
        mainEntityOfPage: { "@id": url, "@type": "WebPage" },
        publisher: { "@id": PERSON_ID },
        url,
        ...(videos.length > 0 ? { video: videos } : {}),
      },
      breadcrumbJsonLd([
        { name: locale === "es" ? "Inicio" : "Home", path: `/${locale}` },
        { name: "Blog", path: `/${locale}/blog` },
        { name: content.title, path: `/${locale}/blog/${post.slug}` },
      ]),
    ],
  };
}

/**
 * One Service with its Offer. The audit carries a closed `price`;
 * starting prices use `priceSpecification.minPrice` so search engines
 * do not read them as a fixed quote. The Offer URL is the detail page.
 */
function serviceJsonLdEntry(locale: Locale, servicePackage: ServicePackage) {
  const copy = servicePackage.copy[locale];
  const offerUrl = absoluteUrl(servicePackagePath(locale, servicePackage.id));
  return {
    "@id": offerUrl,
    "@type": "Service",
    areaServed: { "@type": "Country", name: "ES" },
    description: copy.description,
    name: copy.name,
    offers: {
      "@type": "Offer",
      availability: "https://schema.org/InStock",
      description:
        servicePackage.priceKind === "fixed"
          ? copy.deliverable
          : locale === "es"
            ? `Precio desde. ${copy.deliverable}`
            : `Starting price. ${copy.deliverable}`,
      priceCurrency: "EUR",
      ...(servicePackage.priceKind === "fixed"
        ? { price: servicePackage.priceEur }
        : {
            priceSpecification: {
              "@type": "PriceSpecification",
              minPrice: servicePackage.priceEur,
              priceCurrency: "EUR",
            },
          }),
      url: offerUrl,
    },
    provider: { "@id": PERSON_ID },
    serviceType: copy.name,
    url: offerUrl,
  };
}

/** Services landing graph: one Service per package with its Offer. */
export function servicesJsonLd(locale: Locale): JsonLd {
  const url = absoluteUrl(servicesPath(locale));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@id": url,
        "@type": "WebPage",
        description: SERVICES_COPY[locale].description,
        inLanguage: locale,
        isPartOf: { "@id": WEBSITE_ID },
        name: SERVICES_COPY[locale].title,
        url,
      },
      ...servicePackages.map((servicePackage) => serviceJsonLdEntry(locale, servicePackage)),
      {
        "@id": `${url}#faq`,
        "@type": "FAQPage",
        inLanguage: locale,
        mainEntity: servicesFaqs[locale].map((faq) => ({
          "@type": "Question",
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
          name: faq.question,
        })),
      },
      breadcrumbJsonLd([
        { name: locale === "es" ? "Inicio" : "Home", path: `/${locale}` },
        { name: locale === "es" ? "Servicios" : "Services", path: servicesPath(locale) },
      ]),
    ],
  };
}

/** Package detail graph: WebPage, Service/Offer, FAQ and breadcrumb. */
export function servicePackageJsonLd(
  locale: Locale,
  servicePackage: ServicePackage,
  detail: ServicePackageDetail,
): JsonLd {
  const copy = servicePackage.copy[locale];
  const url = absoluteUrl(servicePackagePath(locale, servicePackage.id));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@id": url,
        "@type": "WebPage",
        description: copy.description,
        inLanguage: locale,
        isPartOf: { "@id": WEBSITE_ID },
        name: `${copy.name} — ${formatPackagePrice(servicePackage, locale)}`,
        url,
      },
      serviceJsonLdEntry(locale, servicePackage),
      {
        "@id": `${url}#faq`,
        "@type": "FAQPage",
        inLanguage: locale,
        mainEntity: detail.faqs.map((faq) => ({
          "@type": "Question",
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
          name: faq.question,
        })),
      },
      breadcrumbJsonLd([
        { name: locale === "es" ? "Inicio" : "Home", path: `/${locale}` },
        { name: locale === "es" ? "Servicios" : "Services", path: servicesPath(locale) },
        { name: copy.name, path: servicePackagePath(locale, servicePackage.id) },
      ]),
    ],
  };
}
