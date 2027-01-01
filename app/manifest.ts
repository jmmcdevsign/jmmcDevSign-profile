import type { MetadataRoute } from "next";

import { AUTHOR_JOB_TITLE, AUTHOR_NAME, SITE_NAME } from "@/app/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    background_color: "#121116",
    description: `${AUTHOR_NAME} — ${AUTHOR_JOB_TITLE}. Angular, React, Next.js, design systems y UX.`,
    display: "minimal-ui",
    icons: [
      { purpose: "any", sizes: "512x512", src: "/assets/icon-512.png", type: "image/png" },
      { purpose: "maskable", sizes: "512x512", src: "/assets/icon-512.png", type: "image/png" },
      { sizes: "180x180", src: "/apple-icon.png", type: "image/png" },
    ],
    lang: "es",
    name: `${AUTHOR_NAME} — ${SITE_NAME}`,
    scope: "/",
    short_name: "JMMC",
    start_url: "/es",
    theme_color: "#121116",
  };
}
