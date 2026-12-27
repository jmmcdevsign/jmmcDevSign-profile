"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  COOKIE_CONSENT_CHANGED_EVENT,
  readCookieConsent,
  type CookieConsent,
} from "@/app/lib/cookie-consent";
import { useLocale } from "@/app/lib/locale-context";

const copy = {
  es: {
    play: "Reproducir vídeo de YouTube",
    notice: "Al pulsar, el vídeo se carga desde YouTube (Google), que puede instalar cookies.",
    title: "Vídeo de YouTube",
  },
  en: {
    play: "Play YouTube video",
    notice: "When you press play, the video loads from YouTube (Google), which may set cookies.",
    title: "YouTube video",
  },
} as const;

/**
 * Poster shown before playback, in the same orientation as the video:
 * long videos use YouTube's 16:9 thumbnail and Shorts the vertical
 * (original aspect ratio) one. Later entries are fallbacks for videos
 * without a high-resolution poster; `object-cover` fills the frame
 * without bands or distortion either way.
 */
function posterSources(variant: "landscape" | "short", videoId: string): string[] {
  const base = `https://i.ytimg.com/vi/${videoId}`;
  return variant === "short"
    ? [`${base}/oardefault.jpg`, `${base}/maxresdefault.jpg`, `${base}/hqdefault.jpg`]
    : [`${base}/maxresdefault.jpg`, `${base}/hqdefault.jpg`];
}

export function YouTubeFacade({ variant = "landscape", videoId }: { variant?: "landscape" | "short"; videoId: string }) {
  const locale = useLocale();
  const t = copy[locale];
  const [loaded, setLoaded] = useState(false);
  const posters = posterSources(variant, videoId);
  const [posterIndex, setPosterIndex] = useState(0);

  useEffect(() => {
    const sync = () => {
      if (readCookieConsent(document.cookie)?.categories.marketing) setLoaded(true);
    };
    sync();
    const onChange = (event: Event) => {
      const consent = (event as CustomEvent<CookieConsent>).detail;
      if (consent?.categories.marketing) setLoaded(true);
    };
    window.addEventListener(COOKIE_CONSENT_CHANGED_EVENT, onChange);
    return () => window.removeEventListener(COOKIE_CONSENT_CHANGED_EVENT, onChange);
  }, []);

  return (
    <div
      className={
        variant === "short"
          ? "mx-auto aspect-[9/16] w-full max-w-sm border border-border bg-surface-container-lowest"
          : "aspect-video w-full border border-border bg-surface-container-lowest"
      }
      data-youtube-variant={variant}
    >
      {loaded ? (
        <iframe
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="h-full w-full"
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`}
          title={t.title}
        />
      ) : (
        <button
          aria-label={t.play}
          className="relative flex h-full w-full cursor-pointer flex-col items-center justify-center gap-space-md overflow-hidden p-space-lg text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          onClick={() => setLoaded(true)}
          type="button"
        >
          <Image
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            data-youtube-poster={variant}
            height={variant === "short" ? 1280 : 720}
            onError={() => setPosterIndex((index) => Math.min(index + 1, posters.length - 1))}
            src={posters[posterIndex]}
            width={variant === "short" ? 720 : 1280}
          />
          <span aria-hidden="true" className="relative flex h-16 w-16 items-center justify-center border border-accent bg-background/85 font-mono text-headline-md text-accent">
            ▶
          </span>
          <span className="relative bg-background/85 px-space-sm py-space-xs font-headline text-label-caps uppercase tracking-[0.08em] text-primary">{t.play}</span>
          <span className="relative bg-background/85 px-space-sm py-space-xs text-body-sm leading-relaxed text-on-surface-variant">{t.notice}</span>
        </button>
      )}
    </div>
  );
}
