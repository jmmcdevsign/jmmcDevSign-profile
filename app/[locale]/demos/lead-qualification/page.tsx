import type { Metadata } from "next";

import { isLocale } from "@/app/lib/i18n";
import { demoMetadata } from "@/app/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return demoMetadata(isLocale(locale) ? locale : "es", "lead-qualification");
}

import { QualificationPanel } from "@/app/[locale]/demos/lead-qualification/qualification-panel";
import { DemoGuideProvider } from "@/app/components/demo-guide";

export default function LeadQualificationPage() {
  return (
    <DemoGuideProvider demo="qualification">
      <main aria-labelledby="qualification-page-title" className="min-h-[calc(100svh-4rem)] bg-background px-margin py-space-lg sm:px-margin-tablet lg:px-margin-desktop">
        <QualificationPanel />
      </main>
    </DemoGuideProvider>
  );
}
