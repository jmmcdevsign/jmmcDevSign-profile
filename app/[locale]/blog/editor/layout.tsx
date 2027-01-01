import type { Metadata } from "next";

import { privateMetadata } from "@/app/lib/seo";

export const metadata: Metadata = privateMetadata("Editor de publicaciones | JMMC DevSign");

export default function BlogEditorLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
