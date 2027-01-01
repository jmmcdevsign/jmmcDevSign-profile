"use client";

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

/**
 * Full-screen blurred loading overlay.
 *
 * Rendered through a portal into <body>: a plain `fixed inset-0` div is
 * only viewport-sized when no ancestor creates a containing block, and
 * transformed / filtered / backdrop-blurred ancestors (cards, menus,
 * motion wrappers) silently shrink it to that ancestor's box, leaving
 * part of the screen unblurred. The portal escapes every ancestor, so
 * the blur always covers the whole viewport. Before mount (SSR and
 * first paint) it renders inline so the loader is visible immediately;
 * the effect then moves the same node to <body>.
 */
export function BrandLoaderOverlay({ label }: Readonly<{ label: string }>) {
  // False during SSR/first paint, true once hydrated on the client.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const overlay = (
    <div
      aria-label={label}
      className="pointer-events-none fixed inset-0 z-[90] grid h-dvh w-screen place-items-center bg-background/40 px-margin backdrop-blur-md"
      data-brand-loader=""
      data-loader-overlay=""
      role="status"
    >
      <span aria-hidden="true" className="animate-pulse font-mono text-headline-md tracking-[0.08em] text-accent">
        {"{JM}"}
      </span>
      <span className="sr-only">{label}</span>
    </div>
  );

  return mounted ? createPortal(overlay, document.body) : overlay;
}
