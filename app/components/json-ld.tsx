import { serializeJsonLd, type JsonLd } from "@/app/lib/seo";

/** Structured data as a native script tag (not next/script: it is not code). */
export function JsonLdScript({ data }: Readonly<{ data: JsonLd }>) {
  return (
    <script
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
      type="application/ld+json"
    />
  );
}
