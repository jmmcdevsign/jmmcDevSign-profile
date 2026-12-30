import type { Metadata } from "next";

import { isLocale } from "@/app/lib/i18n";
import { demoMetadata } from "@/app/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return demoMetadata(isLocale(locale) ? locale : "es", "agent-builder");
}

import { AgentBuilderPanel } from "@/app/[locale]/demos/agent-builder/agent-builder-panel";
import { DemoGuideProvider } from "@/app/components/demo-guide";

export default function AgentBuilderPage() {
  return (
    <DemoGuideProvider demo="agent">
      <main className="min-h-[calc(100svh-4rem)] bg-surface-lowest">
        <AgentBuilderPanel />
      </main>
    </DemoGuideProvider>
  );
}
