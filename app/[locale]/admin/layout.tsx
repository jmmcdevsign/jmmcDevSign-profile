import type { Metadata } from "next";

import { privateMetadata } from "@/app/lib/seo";

export const metadata: Metadata = privateMetadata("Administración | JMMC DevSign");

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
