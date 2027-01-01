import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ServicesLanding } from "@/app/[locale]/_components/service-packages";
import { JsonLdScript } from "@/app/components/json-ld";
import { servicesJsonLd, servicesMetadata } from "@/app/lib/seo";

type ServicesPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: ServicesPageProps): Promise<Metadata> {
  const { locale } = await params;
  return locale === "en" ? servicesMetadata("en") : {};
}

export default async function ServicesPage({ params }: ServicesPageProps) {
  const { locale } = await params;
  if (locale !== "en") notFound();
  return (
    <>
      <JsonLdScript data={servicesJsonLd("en")} />
      <ServicesLanding locale="en" />
    </>
  );
}
