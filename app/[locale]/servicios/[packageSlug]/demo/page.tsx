import { notFound } from "next/navigation";

import { ServiceDemoPage } from "@/app/[locale]/_components/service-demos/service-demo-page";
import { serviceDemoMetadata } from "@/app/lib/seo";
import { servicePackageBySlug, servicePackages } from "@/app/lib/service-packages";
import { servicePackageSlugs } from "@/app/lib/services-paths";

type Props = { params: Promise<{ locale: string; packageSlug: string }> };

export function generateStaticParams() {
  return servicePackages.map(({ id }) => ({ packageSlug: servicePackageSlugs[id].es }));
}

async function resolvePackage({ params }: Props) {
  const { locale, packageSlug } = await params;
  if (locale !== "es") notFound();
  return servicePackageBySlug(locale, packageSlug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  return serviceDemoMetadata("es", await resolvePackage(props));
}

export default async function Page(props: Props) {
  return <ServiceDemoPage locale="es" servicePackage={await resolvePackage(props)} />;
}
