import type { Metadata } from "next";

import { isLocale } from "@/app/lib/i18n";
import { demoMetadata } from "@/app/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return demoMetadata(isLocale(locale) ? locale : "es", "leads-workflow");
}

import { WorkflowPanel } from "@/app/[locale]/demos/leads-workflow/workflow-panel";
import { DemoGuideProvider } from "@/app/components/demo-guide";

export default function LeadsWorkflowPage() {
  return <DemoGuideProvider demo="workflow"><WorkflowPanel /></DemoGuideProvider>;
}
