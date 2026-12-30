import type { Metadata } from "next";

import { isLocale } from "@/app/lib/i18n";
import { demoMetadata } from "@/app/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return demoMetadata(isLocale(locale) ? locale : "es", "orders-realtime");
}

import { OrdersPanel } from "@/app/[locale]/demos/orders-realtime/orders-panel";
import { DemoGuideProvider } from "@/app/components/demo-guide";

export default function OrdersRealtimePage() {
  return <DemoGuideProvider demo="orders"><OrdersPanel /></DemoGuideProvider>;
}
