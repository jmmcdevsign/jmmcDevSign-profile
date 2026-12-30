import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ServicePackageDetail } from "@/app/[locale]/_components/service-packages";
import { JsonLdScript } from "@/app/components/json-ld";
import { servicePackageDetails } from "@/app/lib/service-package-details";
import { servicePackageBySlug, servicePackages } from "@/app/lib/service-packages";
import { servicePackageSlugs } from "@/app/lib/services-paths";
import { servicePackageJsonLd, servicePackageMetadata } from "@/app/lib/seo";

type ServicePackagePageProps = {
  params: Promise<{ locale: string; packageSlug: string }>;
};

export function generateStaticParams() {
  return servicePackages.map((servicePackage) => ({
    packageSlug: servicePackageSlugs[servicePackage.id].en,
  }));
}

export async function generateMetadata({ params }: ServicePackagePageProps): Promise<Metadata> {
  const { locale, packageSlug } = await params;
  if (locale !== "en") return {};
  const servicePackage = servicePackageBySlug("en", packageSlug);
  return servicePackage ? servicePackageMetadata("en", servicePackage) : {};
}

export default async function ServicePackagePage({ params }: ServicePackagePageProps) {
  const { locale, packageSlug } = await params;
  if (locale !== "en") notFound();
  const servicePackage = servicePackageBySlug("en", packageSlug);
  if (!servicePackage) notFound();
  return (
    <>
      <JsonLdScript
        data={servicePackageJsonLd("en", servicePackage, servicePackageDetails[servicePackage.id].en)}
      />
      <ServicePackageDetail locale="en" servicePackage={servicePackage} />
    </>
  );
}
