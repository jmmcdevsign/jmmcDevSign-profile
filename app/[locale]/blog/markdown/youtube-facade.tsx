"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  COOKIE_CONSENT_CHANGED_EVENT,
  readCookieConsent,
  type CookieConsent,
} from "@/app/lib/cookie-consent";
import { useLocale } from "@/app/lib/locale-context";

const copy = {
  es: {
    play: "Reproducir vídeo",
    pause: "Pausar vídeo",
    replay: "Reproducir de nuevo",
    mute: "Silenciar",
    unmute: "Activar sonido",
    fullscreen: "Pantalla completa",
    exitFullscreen: "Salir de pantalla completa",
    progress: "Progreso del vídeo",
    notice: "Al pulsar, el vídeo se carga desde YouTube (Google), que puede instalar cookies.",
    title: "Vídeo",
  },
  en: {
    play: "Play video",
    pause: "Pause video",
    replay: "Play again",
    mute: "Mute",
    unmute: "Unmute",
    fullscreen: "Full screen",
    exitFullscreen: "Exit full screen",
    progress: "Video progress",
    notice: "When you press play, the video loads from YouTube (Google), which may set cookies.",
    title: "Video",
  },
} as const;

function posterSources(variant: "landscape" | "short", videoId: string): string[] {
  const base = `https://i.ytimg.com/vi/${videoId}`;
  return variant === "short"
    ? [`${base}/oardefault.jpg`, `${base}/maxresdefault.jpg`, `${base}/hqdefault.jpg`]
    : [`${base}/maxresdefault.jpg`, `${base}/hqdefault.jpg`];
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.floor(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

export function YouTubeFacade({ variant = "landscape", videoId }: { variant?: "landscape" | "short"; videoId: string }) {
  const locale = useLocale();
  const t = copy[locale];
  const [loaded, setLoaded] = useState(false);
  const [autoplay, setAutoplay] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [pseudoFullscreen, setPseudoFullscreen] = useState(false);
  const posters = posterSources(variant, videoId);
  const [posterIndex, setPosterIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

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

  const command = useCallback((func: string, args: unknown[] = []) => {
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: "command", func, args }),
      "https://www.youtube-nocookie.com",
    );
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== "https://www.youtube-nocookie.com") return;
      try {
        const data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
        const info = data?.info;
        if (!info) return;
        if (typeof info.currentTime === "number") setCurrentTime(info.currentTime);
        if (typeof info.duration === "number" && info.duration > 0) setDuration(info.duration);
        if (typeof info.playerState === "number") {
          setPlaying(info.playerState === 1);
          setEnded(info.playerState === 0);
        }
        if (typeof info.muted === "boolean") setMuted(info.muted);
      } catch {
        // Ignore non-JSON messages from other frames.
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [loaded]);

  const start = () => {
    setAutoplay(true);
    setLoaded(true);
    setPlaying(true);
    setEnded(false);
  };

  const togglePlay = () => {
    if (ended) {
      command("seekTo", [0, true]);
      command("playVideo");
      setEnded(false);
      setPlaying(true);
      return;
    }
    command(playing ? "pauseVideo" : "playVideo");
    setPlaying(!playing);
  };

  const toggleMute = () => {
    command(muted ? "unMute" : "mute");
    setMuted(!muted);
  };

  const seek = (value: number) => {
    setCurrentTime(value);
    command("seekTo", [value, true]);
  };

  useEffect(() => {
    const syncFullscreen = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", syncFullscreen);
    document.addEventListener("webkitfullscreenchange", syncFullscreen);
    return () => {
      document.removeEventListener("fullscreenchange", syncFullscreen);
      document.removeEventListener("webkitfullscreenchange", syncFullscreen);
    };
  }, []);

  const toggleFullscreen = async () => {
    type FullscreenElement = HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };
    type FullscreenDocument = Document & {
      webkitExitFullscreen?: () => Promise<void> | void;
      webkitFullscreenElement?: Element | null;
    };
    const doc = document as FullscreenDocument;
    if (pseudoFullscreen) { setPseudoFullscreen(false); return; }
    try {
      if (document.fullscreenElement || doc.webkitFullscreenElement) {
        await (document.exitFullscreen?.() ?? doc.webkitExitFullscreen?.());
        return;
      }
      const targets = [containerRef.current, iframeRef.current] as (FullscreenElement | null)[];
      for (const target of targets) {
        const request = target?.requestFullscreen ?? target?.webkitRequestFullscreen;
        if (!target || !request) continue;
        try {
          await request.call(target);
          return;
        } catch {
          // Try the next target (iframe) before the external fallback.
        }
      }
      throw new Error("Fullscreen unavailable");
    } catch {
      // iPhone Safari has no element fullscreen: use an in-page custom fullscreen.
      setPseudoFullscreen(true);
    }
  };

  useEffect(() => {
    if (!pseudoFullscreen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setPseudoFullscreen(false); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = previous; window.removeEventListener("keydown", onKey); };
  }, [pseudoFullscreen]);

  const embedParams = new URLSearchParams({
    autoplay: autoplay ? "1" : "0",
    controls: "0",
    disablekb: "1",
    enablejsapi: "1",
    fs: "0",
    iv_load_policy: "3",
    modestbranding: "1",
    playsinline: "1",
    rel: "0",
  });

  return (
    <div
      className={
        pseudoFullscreen
          ? "group fixed inset-0 z-[100] h-[100dvh] w-screen overflow-hidden border-0 bg-black"
          : variant === "short"
          ? "group relative mx-auto aspect-[9/16] w-full max-w-sm overflow-hidden border border-border bg-surface-container-lowest [&:fullscreen]:aspect-auto [&:fullscreen]:h-full [&:fullscreen]:max-w-none"
          : "group relative aspect-video w-full overflow-hidden border border-border bg-surface-container-lowest [&:fullscreen]:aspect-auto [&:fullscreen]:h-full [&:fullscreen]:max-w-none"
      }
      data-youtube-variant={variant}
      ref={containerRef}
    >
      {loaded ? (
        <>
          <iframe
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="pointer-events-none h-full w-full"
            loading="lazy"
            onLoad={() => {
              iframeRef.current?.contentWindow?.postMessage(
                JSON.stringify({ event: "listening", id: videoId }),
                "https://www.youtube-nocookie.com",
              );
            }}
            ref={iframeRef}
            referrerPolicy="strict-origin-when-cross-origin"
            src={`https://www.youtube-nocookie.com/embed/${videoId}?${embedParams.toString()}`}
            title={t.title}
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between bg-background/70 px-space-md py-space-sm font-mono text-mono-code uppercase text-accent backdrop-blur-sm">
            <span>{"{ VIDEO // JMMC }"}</span>
            <span className="text-on-surface-variant">{variant === "short" ? "9:16" : "16:9"}</span>
          </div>
          <button
            aria-label={playing ? t.pause : ended ? t.replay : t.play}
            className="absolute inset-0 flex cursor-pointer items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            onClick={togglePlay}
            type="button"
          >
            {!playing ? (
              <span aria-hidden="true" className="flex h-16 w-16 items-center justify-center border border-accent bg-background/85 font-mono text-headline-md text-accent">
                {ended ? "↺" : "▶"}
              </span>
            ) : null}
          </button>
          <div className="absolute inset-x-0 bottom-0 z-10 flex items-center gap-space-sm border-t border-accent/40 bg-background/90 px-space-md py-space-sm backdrop-blur-sm">
            <button
              aria-label={playing ? t.pause : ended ? t.replay : t.play}
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-accent font-mono text-accent transition-colors hover:bg-accent hover:text-background focus-visible:outline-2 focus-visible:outline-accent"
              onClick={togglePlay}
              type="button"
            >
              <span aria-hidden="true">{playing ? "❚❚" : ended ? "↺" : "▶"}</span>
            </button>
            <span className="shrink-0 font-mono text-mono-code text-on-surface-variant">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
            <input
              aria-label={t.progress}
              className="min-w-0 flex-1 cursor-pointer accent-accent"
              max={duration || 0}
              min={0}
              onChange={(event) => seek(Number(event.target.value))}
              step={0.1}
              type="range"
              value={Math.min(currentTime, duration || currentTime)}
            />
            <button
              aria-label={muted ? t.unmute : t.mute}
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-border font-mono text-primary transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
              onClick={toggleMute}
              type="button"
            >
              <span aria-hidden="true">{muted ? "✕" : "♪"}</span>
            </button>
            <button
              aria-label={isFullscreen || pseudoFullscreen ? t.exitFullscreen : t.fullscreen}
              aria-pressed={isFullscreen || pseudoFullscreen}
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-border font-mono text-primary transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
              onClick={() => void toggleFullscreen()}
              type="button"
            >
              <span aria-hidden="true">⛶</span>
            </button>
          </div>
        </>
      ) : (
        <button
          aria-label={t.play}
          className="relative flex h-full w-full cursor-pointer flex-col items-center justify-center gap-space-md overflow-hidden p-space-lg text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          onClick={start}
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
          <span aria-hidden="true" className="absolute inset-x-0 top-0 flex items-center justify-between bg-background/70 px-space-md py-space-sm font-mono text-mono-code uppercase text-accent backdrop-blur-sm">
            <span>{"{ VIDEO // JMMC }"}</span>
            <span className="text-on-surface-variant">{variant === "short" ? "9:16" : "16:9"}</span>
          </span>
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
