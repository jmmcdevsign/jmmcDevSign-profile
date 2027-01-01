import type { Metadata } from "next";
import { NotFoundPage } from "@/app/components/not-found-page";

export const metadata: Metadata = {
  robots: { follow: false, index: false },
  title: "404 · Página no encontrada / Page not found | JMMC DevSign",
};

export default function NotFound() {
  return <NotFoundPage />;
}
