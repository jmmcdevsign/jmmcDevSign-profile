import type { Metadata } from "next";

import { RoutePlaceholder } from "@/app/[locale]/_components/route-placeholder";
import { isLocale } from "@/app/lib/i18n";
import { demosIndexMetadata } from "@/app/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return demosIndexMetadata(isLocale(locale) ? locale : "es");
}

export default function DemosPage() {
  return <RoutePlaceholder routeKey="demos-index" />;
}
