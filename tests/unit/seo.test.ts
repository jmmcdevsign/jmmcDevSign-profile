import { describe, expect, it } from "vitest";

import manifest from "@/app/manifest";
import robots from "@/app/robots";
import {
  blogIndexMetadata,
  blogPostJsonLd,
  buildRssFeed,
  buildSitemapEntries,
  demoMetadata,
  extractYouTubeVideoIds,
  homeMetadata,
  privateMetadata,
  profilePageJsonLd,
  serializeJsonLd,
  serviceDemoMetadata,
  servicePackageJsonLd,
  servicePackageMetadata,
  servicesJsonLd,
  servicesMetadata,
  siteJsonLd,
} from "@/app/lib/seo";
import { servicePackageHref, servicePackages } from "@/app/lib/service-packages";
import { POST_FIXTURES } from "@/tests/fixtures/post-fixtures";
import { config as proxyConfig } from "@/proxy";

const publishedPost = POST_FIXTURES[1];

describe("seo metadata", () => {
  it.each(["es", "en"] as const)("home %s has a unique title, canonical .com and hreflang", (locale) => {
    const metadata = homeMetadata(locale);
    expect(metadata.title).toContain("Juanma Molins");
    expect(metadata.title).toContain("Senior Frontend Developer & UX Engineer");
    expect(metadata.description).not.toContain("mock");
    expect(metadata.alternates?.canonical).toBe(`https://www.jmmcdevsign.com/${locale}`);
    expect(metadata.alternates?.languages).toEqual({
      en: "https://www.jmmcdevsign.com/en",
      es: "https://www.jmmcdevsign.com/es",
      "x-default": "https://www.jmmcdevsign.com/es",
    });
    expect(metadata.openGraph).toMatchObject({ siteName: "JMMC DevSign", type: "profile" });
    expect(metadata.twitter).toMatchObject({ card: "summary_large_image" });
  });

  it("home descriptions differ per locale", () => {
    expect(homeMetadata("es").description).not.toBe(homeMetadata("en").description);
    expect(homeMetadata("en").description).toContain("based in Madrid");
  });

  it("home metadata carries price and booking intent in both locales", () => {
    expect(homeMetadata("es").title).toContain("490 €");
    expect(homeMetadata("es").description).toContain("reserva online");
    expect(homeMetadata("en").title).toContain("€490");
    expect(homeMetadata("en").description).toContain("book online");
  });

  it("blog index is canonical on the .com with an RSS alternate", () => {
    const metadata = blogIndexMetadata("es");
    expect(metadata.alternates?.canonical).toBe("https://www.jmmcdevsign.com/es/blog");
    expect(metadata.alternates?.types?.["application/rss+xml"]).toEqual([
      { title: "JMMC DevSign — Blog", url: "https://www.jmmcdevsign.com/es/feed.xml" },
    ]);
  });

  it("demo pages get unique localized metadata", () => {
    const es = demoMetadata("es", "agent-builder");
    const en = demoMetadata("en", "agent-builder");
    expect(es.title).not.toBe(en.title);
    expect(es.alternates?.canonical).toBe("https://www.jmmcdevsign.com/es/demos/agent-builder");
    expect(en.alternates?.canonical).toBe("https://www.jmmcdevsign.com/en/demos/agent-builder");
  });

  it.each(servicePackages)("lists the canonical $id demos with reciprocal language links", (servicePackage) => {
    const es = `https://www.jmmcdevsign.com${servicePackageHref("es", servicePackage)}/demo`;
    const en = `https://www.jmmcdevsign.com${servicePackageHref("en", servicePackage)}/demo`;
    const languages = { es, en, "x-default": es };
    const entries = buildSitemapEntries(POST_FIXTURES);
    for (const locale of ["es", "en"] as const) {
      const metadata = serviceDemoMetadata(locale, servicePackage);
      expect(metadata.title).toContain(servicePackage.copy[locale].name);
      expect(metadata.title).not.toBe(servicePackageMetadata(locale, servicePackage).title);
      expect(metadata.alternates).toMatchObject({ canonical: languages[locale], languages });
      const matches = entries.filter(({ url }) => url === languages[locale]);
      expect(matches).toHaveLength(1);
      expect(matches[0].alternates?.languages).toEqual(languages);
    }
  });

  it("services landing gets localized metadata with prices and hreflang", () => {
    const es = servicesMetadata("es");
    const en = servicesMetadata("en");
    expect(es.title).toContain("Servicios");
    expect(es.title).toContain("490 €");
    expect(en.title).toContain("€490");
    expect(es.description).toContain("490");
    expect(es.description).toContain("reserva online");
    expect(es.alternates?.canonical).toBe("https://www.jmmcdevsign.com/es/servicios");
    expect(en.alternates?.canonical).toBe("https://www.jmmcdevsign.com/en/services");
    expect(es.alternates?.languages).toEqual({
      en: "https://www.jmmcdevsign.com/en/services",
      es: "https://www.jmmcdevsign.com/es/servicios",
      "x-default": "https://www.jmmcdevsign.com/es/servicios",
    });
  });

  it("private surfaces are noindex without a canonical", () => {
    const metadata = privateMetadata("Acceso");
    expect(metadata.robots).toMatchObject({ follow: false, index: false });
    expect(metadata.alternates).toBeUndefined();
  });
});

describe("robots, sitemap and manifest", () => {
  it("robots allows public pages, blocks admin/api and points at the sitemap", () => {
    const result = robots();
    expect(result.sitemap).toBe("https://www.jmmcdevsign.com/sitemap.xml");
    expect(result.rules).toMatchObject({
      allow: "/",
      disallow: ["/api/", "/en/admin/", "/es/admin/"],
      userAgent: "*",
    });
  });

  it("sitemap lists home, blog, demos, legal and published posts in ES/EN only", () => {
    const entries = buildSitemapEntries(POST_FIXTURES);
    const urls = entries.map((entry) => entry.url);
    expect(urls).toContain("https://www.jmmcdevsign.com/es");
    expect(urls).toContain("https://www.jmmcdevsign.com/en");
    expect(urls).toContain("https://www.jmmcdevsign.com/es/blog");
    expect(urls).toContain("https://www.jmmcdevsign.com/en/blog");
    expect(urls).toContain(`https://www.jmmcdevsign.com/es/blog/${publishedPost.slug}`);
    expect(urls).toContain(`https://www.jmmcdevsign.com/en/blog/${publishedPost.slug}`);
    expect(urls).toContain("https://www.jmmcdevsign.com/es/servicios");
    expect(urls).toContain("https://www.jmmcdevsign.com/en/services");
    expect(urls).toContain("https://www.jmmcdevsign.com/es/servicios/auditoria-frontend-ux");
    expect(urls).toContain("https://www.jmmcdevsign.com/en/services/frontend-ux-audit");
    expect(urls).toContain("https://www.jmmcdevsign.com/es/servicios/sistema-full-stack");
    expect(urls).toContain("https://www.jmmcdevsign.com/en/services/full-stack-system");
    expect(urls).toContain("https://www.jmmcdevsign.com/es/aviso-legal");
    expect(urls).toContain("https://www.jmmcdevsign.com/en/legal-notice");
    expect(urls.some((url) => url.includes("/login") || url.includes("/editor") || url.includes("/admin"))).toBe(false);
    expect(urls.some((url) => url.includes("notas-sistema-editorial"))).toBe(false);
    expect(urls.every((url) => url.startsWith("https://www.jmmcdevsign.com/"))).toBe(true);

    const postEntry = entries.find((entry) => entry.url.endsWith(`/es/blog/${publishedPost.slug}`));
    expect(postEntry?.lastModified).toEqual(new Date(publishedPost.updatedAt));
    expect(postEntry?.alternates?.languages).toMatchObject({
      en: `https://www.jmmcdevsign.com/en/blog/${publishedPost.slug}`,
      es: `https://www.jmmcdevsign.com/es/blog/${publishedPost.slug}`,
    });
  });

  it("proxy matcher lets the generated social images through", () => {
    const matcher = new RegExp(`^${proxyConfig.matcher[0]}$`);
    expect(matcher.test("/opengraph-image")).toBe(false);
    expect(matcher.test("/twitter-image")).toBe(false);
    expect(matcher.test("/es/blog")).toBe(true);
  });

  it("manifest names the site and ships installable icons", () => {
    const result = manifest();
    expect(result.name).toContain("Juanma Molins");
    expect(result.start_url).toBe("/es");
    expect(result.icons?.some((icon) => icon.sizes === "512x512")).toBe(true);
  });
});

describe("rss feed", () => {
  it("links published posts on the .com and escapes XML", () => {
    const feed = buildRssFeed(
      [{ ...publishedPost, excerpt: "A & B <C>", title: "Título & <prueba>" }],
      "es",
    );
    expect(feed).toContain(`<link>https://www.jmmcdevsign.com/es/blog/${publishedPost.slug}</link>`);
    expect(feed).toContain("Título &amp; &lt;prueba&gt;");
    expect(feed).toContain("<language>es-ES</language>");
  });

  it("excludes drafts", () => {
    expect(buildRssFeed(POST_FIXTURES, "en")).not.toContain("notas-sistema-editorial");
  });
});

describe("json-ld", () => {
  it("site graph describes the person and the website", () => {
    const graph = siteJsonLd()["@graph"] as Array<Record<string, unknown>>;
    expect(graph.map((entry) => entry["@type"])).toEqual(["Person", "WebSite"]);
    expect(graph[0]).toMatchObject({
      jobTitle: "Senior Frontend Developer & UX Engineer",
      name: "Juanma Molins",
    });
    expect(graph[0].sameAs).toContain("https://www.linkedin.com/in/jmmcdevsign");
    expect(graph[0].sameAs).toContain("https://github.com/jmmcdevsign");
  });

  it("profile page references the person", () => {
    expect(profilePageJsonLd("en")).toMatchObject({
      "@type": "ProfilePage",
      inLanguage: "en",
      url: "https://www.jmmcdevsign.com/en",
    });
  });

  it("blog posting carries author, dates, breadcrumb and video objects", () => {
    const post = {
      ...publishedPost,
      bodyMarkdown: `${publishedPost.bodyMarkdown}\n\n::youtube[abc123XYZ_-]\n\nhttps://youtu.be/abc123XYZ_-\n\nhttps://www.youtube.com/watch?v=def456UVW_1`,
    };
    const graph = blogPostJsonLd({ coverSrc: "/cover.png", locale: "es", post })["@graph"] as Array<
      Record<string, unknown>
    >;
    expect(graph[0]).toMatchObject({
      "@type": "BlogPosting",
      dateModified: post.updatedAt,
      datePublished: post.publishedAt,
      image: "https://www.jmmcdevsign.com/cover.png",
      url: `https://www.jmmcdevsign.com/es/blog/${post.slug}`,
    });
    expect(graph[0].author).toMatchObject({ name: "Juanma Molins" });
    const videos = graph[0].video as Array<Record<string, unknown>>;
    expect(videos).toHaveLength(2);
    expect(videos[0]).toMatchObject({
      "@type": "VideoObject",
      embedUrl: "https://www.youtube-nocookie.com/embed/abc123XYZ_-",
      thumbnailUrl: "https://i.ytimg.com/vi/abc123XYZ_-/hqdefault.jpg",
      uploadDate: post.publishedAt,
    });
    expect(graph[1]["@type"]).toBe("BreadcrumbList");
  });

  it("extracts unique youtube ids and serializes without script break-out", () => {
    expect(extractYouTubeVideoIds("::youtube[abc123XYZ_-] https://youtube.com/shorts/abc123XYZ_-")).toEqual([
      "abc123XYZ_-",
    ]);
    expect(serializeJsonLd({ name: "</script>" })).not.toContain("</script>");
  });
});

describe("services json-ld", () => {
  it("describes each package as a Service with its Offer", () => {
    const graph = servicesJsonLd("es")["@graph"] as Array<Record<string, unknown>>;
    const services = graph.filter((entry) => entry["@type"] === "Service");
    expect(services).toHaveLength(4);

    const offers = services.map((service) => service.offers as Record<string, unknown>);
    expect(offers[0]).toMatchObject({
      "@type": "Offer",
      availability: "https://schema.org/InStock",
      price: 490,
      priceCurrency: "EUR",
      url: "https://www.jmmcdevsign.com/es/servicios/auditoria-frontend-ux",
    });
    // Starting prices are minPrice, never a closed quote.
    expect(offers[1].price).toBeUndefined();
    expect(offers[1].priceSpecification).toMatchObject({ minPrice: 2900, priceCurrency: "EUR" });
    expect(offers[2].price).toBeUndefined();
    expect(offers[2].priceSpecification).toMatchObject({ minPrice: 1900, priceCurrency: "EUR" });
    expect(offers[3].price).toBeUndefined();
    expect(offers[3].priceSpecification).toMatchObject({ minPrice: 4900, priceCurrency: "EUR" });
    expect(offers[3].url).toBe("https://www.jmmcdevsign.com/es/servicios/sistema-full-stack");
    expect(services[0].provider).toEqual({ "@id": "https://www.jmmcdevsign.com/#person" });
  });

  it("carries the visible services FAQ as FAQPage", async () => {
    const { servicesFaqs } = await import("@/app/lib/services-faq");
    const graph = servicesJsonLd("es")["@graph"] as Array<Record<string, unknown>>;
    const faqPage = graph.find((entry) => entry["@type"] === "FAQPage");
    const questions = faqPage?.mainEntity as Array<Record<string, unknown>>;
    expect(questions.map((question) => question.name)).toEqual(servicesFaqs.es.map((faq) => faq.question));
    expect((questions[0].acceptedAnswer as Record<string, unknown>).text).toBe(servicesFaqs.es[0].answer);
  });

  it("localizes names and URLs in English", () => {
    const graph = servicesJsonLd("en")["@graph"] as Array<Record<string, unknown>>;
    const services = graph.filter((entry) => entry["@type"] === "Service");
    expect(services[0].name).toBe("Frontend & UX audit");
    expect((services[0].offers as Record<string, unknown>).url).toBe(
      "https://www.jmmcdevsign.com/en/services/frontend-ux-audit",
    );
  });
});

describe("service package detail seo", () => {
  it("gives each detail page localized metadata with price, canonical and hreflang", () => {
    const fullStack = servicePackages.find((candidate) => candidate.id === "full-stack")!;
    const es = servicePackageMetadata("es", fullStack);
    const en = servicePackageMetadata("en", fullStack);
    expect(es.title).toContain("Sistema full stack");
    expect(es.title).toContain("4.900");
    expect(es.description).toContain("Alcance, entregables, proceso, plazos");
    expect(es.alternates?.canonical).toBe("https://www.jmmcdevsign.com/es/servicios/sistema-full-stack");
    expect(en.alternates?.canonical).toBe("https://www.jmmcdevsign.com/en/services/full-stack-system");
    expect(es.alternates?.languages).toEqual({
      en: "https://www.jmmcdevsign.com/en/services/full-stack-system",
      es: "https://www.jmmcdevsign.com/es/servicios/sistema-full-stack",
      "x-default": "https://www.jmmcdevsign.com/es/servicios/sistema-full-stack",
    });
    expect(en.title).toContain("Full-stack system");
    expect(en.title).toContain("€4,900");
    expect(es.title).toContain("alcance y precio");
    expect(es.description).toContain("Reserva online");
  });

  it("describes the detail page as Service/Offer plus FAQPage and breadcrumb", async () => {
    const { servicePackageDetails } = await import("@/app/lib/service-package-details");
    const fullStack = servicePackages.find((candidate) => candidate.id === "full-stack")!;
    const graph = servicePackageJsonLd("es", fullStack, servicePackageDetails["full-stack"].es)["@graph"] as Array<
      Record<string, unknown>
    >;
    const types = graph.map((entry) => entry["@type"]);
    expect(types).toEqual(["WebPage", "Service", "FAQPage", "BreadcrumbList"]);
    const faq = graph[2].mainEntity as Array<Record<string, unknown>>;
    expect(faq.length).toBeGreaterThanOrEqual(4);
    expect(faq[0]["@type"]).toBe("Question");
    expect((faq[0].acceptedAnswer as Record<string, unknown>)["@type"]).toBe("Answer");
  });
});
