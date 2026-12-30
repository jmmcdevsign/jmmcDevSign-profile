import type { Metadata } from "next";
import { Suspense } from "react";

import { LandingBlogArchiveFallback, LandingPage } from "@/app/[locale]/_components/landing-page";
import { LandingBlogArchive } from "@/app/[locale]/_components/landing-blog-section";
import { JsonLdScript } from "@/app/components/json-ld";
import { isLocale } from "@/app/lib/i18n";
import { homeMetadata, profilePageJsonLd } from "@/app/lib/seo";

type HomePageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale } = await params;
  return homeMetadata(isLocale(locale) ? locale : "es");
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  return (
    <>
      <JsonLdScript data={profilePageJsonLd(isLocale(locale) ? locale : "es")} />
      <LandingPage
        blog={
          <Suspense fallback={<LandingBlogArchiveFallback />}>
            <LandingBlogArchive params={params} />
          </Suspense>
        }
      />
    </>
  );
}
