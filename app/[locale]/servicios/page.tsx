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
  return locale === "es" ? servicesMetadata("es") : {};
}

export default async function ServiciosPage({ params }: ServicesPageProps) {
  const { locale } = await params;
  if (locale !== "es") notFound();
  return (
    <>
      <JsonLdScript data={servicesJsonLd("es")} />
      <ServicesLanding locale="es" />
    </>
  );
}
