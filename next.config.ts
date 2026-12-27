import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseStorageOrigin = supabaseUrl ? new URL(supabaseUrl) : null;

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  images: {
    remotePatterns: [
      // YouTube video posters (16:9 for long videos, vertical for Shorts).
      { hostname: "i.ytimg.com", pathname: "/vi/**", protocol: "https", search: "" },
      ...(supabaseStorageOrigin ? [{
        hostname: supabaseStorageOrigin.hostname,
        pathname: "/storage/v1/object/public/post-covers/**",
        port: supabaseStorageOrigin.port,
        protocol: supabaseStorageOrigin.protocol.slice(0, -1) as "http" | "https",
        search: "",
      }] : []),
    ],
  },
  partialPrefetching: true,
  redirects() {
    return [{ source: "/", destination: "/es", permanent: false }];
  },
};

export default nextConfig;
