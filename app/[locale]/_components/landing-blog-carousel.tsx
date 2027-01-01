"use client";

import { useLocale } from "@/app/lib/locale-context";
import { localePath } from "@/app/lib/i18n";
import { usePublicCopy } from "@/app/lib/use-public-copy";

import Image from "next/image";
import Link from "@/app/components/site-link";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

import { Card } from "@/app/components/ui";
import { usePrefersReducedMotion } from "@/app/[locale]/_components/use-prefers-reduced-motion";

export type LandingCarouselPost = {
  category: string;
  date: string;
  description: string;
  hasVideo: boolean;
  href: string;
  id: string;
  image: string;
  imageAlt: string;
  readingTime: string;
  tags: readonly string[];
  title: string;
};

/** Tags match across case and accents, so `?tag=automatizacion` finds «automatización». */
export function normalizeTagKey(tag: string): string {
  return tag
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/gu, "");
}

/** Every distinct tag in the archive, in first-appearance order, with its post count. */
export function collectCarouselTags(
  posts: readonly LandingCarouselPost[],
): readonly { count: number; key: string; label: string }[] {
  const byKey = new Map<string, { count: number; key: string; label: string }>();
  for (const post of posts) {
    const seenInPost = new Set<string>();
    for (const tag of post.tags) {
      const label = tag.trim();
      const key = normalizeTagKey(label);
      if (!key || seenInPost.has(key)) continue;
      seenInPost.add(key);
      const entry = byKey.get(key);
      if (entry) entry.count += 1;
      else byKey.set(key, { count: 1, key, label });
    }
  }
  return [...byKey.values()];
}

export function filterCarouselPosts(
  posts: readonly LandingCarouselPost[],
  activeTag: string | null,
): readonly LandingCarouselPost[] {
  if (!activeTag) return posts;
  const key = normalizeTagKey(activeTag);
  return posts.filter((post) => post.tags.some((tag) => normalizeTagKey(tag) === key));
}

const copy = {
  es: {
    all: "Todas",
    empty: "Sin publicaciones con este tag.",
    filterByTag: (tag: string) => `Filtrar por el tag ${tag}`,
    filterLabel: "Filtrar publicaciones por tag",
    nextTags: "Ver más tags",
    previousTags: "Ver tags anteriores",
    results: (count: number) => (count === 1 ? "1 publicación" : `${count} publicaciones`),
    showAll: "Ver todas",
    slide: (index: number, total: number) => `${index} de ${total}`,
  },
  en: {
    all: "All",
    empty: "No posts with this tag.",
    filterByTag: (tag: string) => `Filter by the ${tag} tag`,
    filterLabel: "Filter posts by tag",
    nextTags: "Show more tags",
    previousTags: "Show previous tags",
    results: (count: number) => (count === 1 ? "1 post" : `${count} posts`),
    showAll: "View all",
    slide: (index: number, total: number) => `${index} of ${total}`,
  },
} as const;

const chipClass =
  "inline-flex min-h-11 shrink-0 snap-start items-center gap-space-xs border px-space-md font-mono text-mono-code uppercase tracking-[0.06em] transition-colors";
const chipIdleClass =
  "border-border bg-surface-container-high text-on-surface-variant hover:border-accent hover:text-accent active:border-accent active:text-accent";
const chipActiveClass = "border-accent bg-accent text-background";

type LandingBlogCarouselProps = {
  /** Controlled filter; omit both props to let the carousel own it. */
  activeTag?: string | null;
  onTagChange?: (tag: string | null) => void;
  posts: readonly LandingCarouselPost[];
};

export function LandingBlogCarousel({ activeTag, onTagChange, posts }: Readonly<LandingBlogCarouselProps>) {
  const t = usePublicCopy();
  const locale = useLocale();
  const labels = copy[locale];
  const [internalTag, setInternalTag] = useState<string | null>(null);
  const selectedTag = activeTag === undefined ? internalTag : activeTag;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const tagsTrackRef = useRef<HTMLDivElement>(null);
  const [tagsScroll, setTagsScroll] = useState({ canNext: false, canPrevious: false });

  const updateTagsScroll = useCallback(() => {
    const track = tagsTrackRef.current;
    if (!track) return;
    setTagsScroll({
      canNext: track.scrollLeft + track.clientWidth < track.scrollWidth - 1,
      canPrevious: track.scrollLeft > 1,
    });
  }, []);

  const scrollTags = (direction: 1 | -1) => {
    const track = tagsTrackRef.current;
    if (!track) return;
    track.scrollBy?.({
      behavior: shouldReduceMotion ? "auto" : "smooth",
      left: direction * Math.max(240, track.clientWidth * 0.8),
    });
  };
  const dragStart = useRef<{ pointerId: number; scrollLeft: number; x: number } | null>(null);
  const suppressClickUntil = useRef(0);
  const scrollFrame = useRef(0);
  const shouldReduceMotion = usePrefersReducedMotion();

  const tags = useMemo(() => collectCarouselTags(posts), [posts]);
  const visiblePosts = useMemo(() => filterCarouselPosts(posts, selectedTag), [posts, selectedTag]);
  const clampedIndex = Math.min(activeIndex, Math.max(0, visiblePosts.length - 1));

  useEffect(() => {
    updateTagsScroll();
    window.addEventListener("resize", updateTagsScroll);
    return () => window.removeEventListener("resize", updateTagsScroll);
  }, [tags, updateTagsScroll]);


  if (posts.length === 0) {
    return null;
  }

  const scrollToSlide = (index: number) => {
    const track = trackRef.current;
    const nextIndex = Math.min(visiblePosts.length - 1, Math.max(0, index));
    setActiveIndex(nextIndex);
    const slide = track?.children[nextIndex] as HTMLElement | undefined;
    if (!track || !slide) return;
    const left = track.scrollLeft + slide.getBoundingClientRect().left - track.getBoundingClientRect().left;
    track.scrollTo?.({ behavior: shouldReduceMotion ? "auto" : "smooth", left });
  };

  const selectTag = (tag: string | null) => {
    if (activeTag === undefined) setInternalTag(tag);
    onTagChange?.(tag);
    setActiveIndex(0);
    trackRef.current?.scrollTo?.({ behavior: "auto", left: 0 });
  };

  const handleScroll = () => {
    if (scrollFrame.current) return;
    scrollFrame.current = requestAnimationFrame(() => {
      scrollFrame.current = 0;
      const track = trackRef.current;
      if (!track || track.clientWidth === 0) return;
      const trackLeft = track.getBoundingClientRect().left;
      let nearest = 0;
      let nearestDistance = Number.POSITIVE_INFINITY;
      [...track.children].forEach((child, index) => {
        const distance = Math.abs(child.getBoundingClientRect().left - trackLeft);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearest = index;
        }
      });
      setActiveIndex(nearest);
    });
  };

  // Touch keeps the native scroll-snap swipe; only mouse/pen drags are
  // translated into scrolling, and never from a link or button inside a
  // slide, so taps on badges and «[ LEER DOSSIER ]» keep their target.
  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch" || !event.isPrimary || event.button !== 0) return;
    if (event.target instanceof Element && event.target.closest("a, button, input, select, textarea")) return;
    dragStart.current = { pointerId: event.pointerId, scrollLeft: event.currentTarget.scrollLeft, x: event.clientX };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = dragStart.current;
    if (!start || start.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - start.x;
    if (Math.abs(deltaX) <= 6) return;
    if (!event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    }
    setIsDragging(true);
    event.currentTarget.scrollLeft = start.scrollLeft - deltaX;
  };

  const finishDrag = (event: PointerEvent<HTMLDivElement>) => {
    const start = dragStart.current;
    dragStart.current = null;
    setIsDragging(false);
    if (!start || start.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - start.x;
    if (Math.abs(deltaX) > 8) {
      suppressClickUntil.current = Date.now() + 350;
    }
    // A deliberate drag lands on the neighbouring slide instead of letting
    // scroll-snap pull a wide slide back to where the drag started.
    if (deltaX <= -60) scrollToSlide(clampedIndex + 1);
    else if (deltaX >= 60) scrollToSlide(clampedIndex - 1);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollToSlide(clampedIndex + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollToSlide(clampedIndex - 1);
    }
  };

  return (
    <div
      aria-label={t("Carrusel de publicaciones técnicas")}
      aria-roledescription={locale === "es" ? "carrusel" : "carousel"}
      className="grid grid-cols-1 min-w-0 gap-space-md"
      role="region"
    >
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-space-sm">
        <div className="flex min-w-0 max-w-full items-center gap-space-xs lg:flex-1">
          <button
            aria-label={labels.previousTags}
            className="hidden min-h-11 min-w-11 shrink-0 items-center justify-center border border-border text-primary transition-colors hover:border-accent hover:text-accent disabled:pointer-events-none disabled:opacity-30 lg:inline-flex"
            data-testid="tags-scroll-previous"
            disabled={!tagsScroll.canPrevious}
            onClick={() => scrollTags(-1)}
            type="button"
          >
            ←
          </button>
        <div
          aria-label={labels.filterLabel}
          className="flex max-w-full min-w-0 snap-x gap-space-xs overflow-x-auto pb-space-xs [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          onScroll={updateTagsScroll}
          ref={tagsTrackRef}
          role="group"
        >
          <button
            aria-pressed={selectedTag === null}
            className={`${chipClass} ${selectedTag === null ? chipActiveClass : chipIdleClass}`}
            onClick={() => selectTag(null)}
            type="button"
          >
            {labels.all}
            <span aria-hidden="true" className="opacity-70">{posts.length}</span>
          </button>
          {tags.map((tag) => {
            const isActive = selectedTag !== null && normalizeTagKey(selectedTag) === tag.key;
            return (
              <button
                aria-pressed={isActive}
                className={`${chipClass} ${isActive ? chipActiveClass : chipIdleClass}`}
                key={tag.key}
                onClick={() => selectTag(isActive ? null : tag.label)}
                type="button"
              >
                {tag.label}
                <span aria-hidden="true" className="opacity-70">{tag.count}</span>
              </button>
            );
          })}
        </div>
          <button
            aria-label={labels.nextTags}
            className="hidden min-h-11 min-w-11 shrink-0 items-center justify-center border border-border text-primary transition-colors hover:border-accent hover:text-accent disabled:pointer-events-none disabled:opacity-30 lg:inline-flex"
            data-testid="tags-scroll-next"
            disabled={!tagsScroll.canNext}
            onClick={() => scrollTags(1)}
            type="button"
          >
            →
          </button>
        </div>
        <span aria-atomic="true" className="font-mono text-mono-code uppercase text-on-surface-variant" role="status">
          {labels.results(visiblePosts.length)}
        </span>
      </div>

      {visiblePosts.length === 0 ? (
        <div className="grid grid-cols-1 justify-items-start gap-space-md border border-border bg-surface-container-high p-space-lg">
          <p className="text-body-md text-on-surface-variant">{labels.empty}</p>
          <button className={`${chipClass} ${chipIdleClass}`} onClick={() => selectTag(null)} type="button">
            {labels.showAll}
          </button>
        </div>
      ) : (
        <>
          <div
            aria-label={t("Carrusel de publicaciones técnicas")}
            className={`flex min-w-0 cursor-grab gap-space-md overflow-x-auto overscroll-x-contain pb-space-sm [scrollbar-color:var(--color-accent)_transparent] [scrollbar-width:thin] [touch-action:pan-x_pan-y] active:cursor-grabbing lg:gap-space-lg ${
              isDragging ? "snap-none select-none" : "snap-x snap-mandatory"
            }`}
            data-testid="landing-publications-swipe"
            onClickCapture={(event) => {
              if (Date.now() < suppressClickUntil.current) {
                event.preventDefault();
                event.stopPropagation();
              }
            }}
            onDragStart={(event) => event.preventDefault()}
            onKeyDown={handleKeyDown}
            onPointerCancel={finishDrag}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onScroll={handleScroll}
            ref={trackRef}
            tabIndex={0}
          >
            {visiblePosts.map((post, index) => (
              <Card
                aria-label={`${labels.slide(index + 1, visiblePosts.length)}: ${post.title}`}
                aria-roledescription={locale === "es" ? "publicación" : "post"}
                className="flex w-[88%] shrink-0 snap-start flex-col p-space-md sm:w-[72%] md:p-space-xl lg:w-[82%] xl:w-[76%]"
                key={post.id}
                role="group"
              >
                <div className="grid grid-cols-1 flex-1 gap-space-lg md:grid-cols-12 md:items-center md:gap-space-xl">
                  <div className="relative aspect-[4/3] overflow-clip bg-surface-container-highest md:col-span-5">
                    <Image
                      alt={post.imageAlt}
                      className="pointer-events-none object-cover"
                      draggable={false}
                      fill
                      sizes="(min-width: 1024px) 34vw, 80vw"
                      src={post.image}
                    />
                    <span className="absolute start-space-sm top-space-sm bg-background/90 px-space-sm py-space-xs font-mono text-mono-code text-accent">
                      {`{ ${String(index + 1).padStart(2, "0")} // FEATURED }`}
                    </span>
                    {post.hasVideo ? (
                      <span className="absolute bottom-space-sm end-space-sm bg-background/90 px-space-sm py-space-xs font-mono text-mono-code text-accent">
                        {"{ VIDEO }"}
                      </span>
                    ) : null}
                  </div>
                  <div className="flex h-full flex-col justify-between gap-space-lg md:col-span-7">
                    <div>
                      <div className="mb-space-sm flex flex-wrap items-center justify-between gap-space-sm font-mono text-mono-code uppercase text-on-surface-variant">
                        <span className="text-accent">{`{ ${post.category} }`}</span>
                        <span>{post.date}</span>
                      </div>
                      <h3 className="line-clamp-4 font-headline text-headline-lg uppercase leading-tight text-primary">{post.title}</h3>
                      <p className="mt-space-sm line-clamp-4 text-body-md text-secondary">{post.description}</p>
                      {post.tags.length > 0 ? (
                        <ul aria-label={labels.filterLabel} className="mt-space-md flex flex-wrap gap-space-xs">
                          {[...new Map(post.tags.map((tag) => [normalizeTagKey(tag), tag.trim()])).entries()]
                            .filter(([key]) => key)
                            .map(([key, tag]) => {
                              const isActive = selectedTag !== null && normalizeTagKey(selectedTag) === key;
                              return (
                                <li key={key}>
                                  <button
                                    aria-label={labels.filterByTag(tag)}
                                    aria-pressed={isActive}
                                    className={`inline-flex min-h-10 items-center border px-space-sm font-mono text-mono-code uppercase transition-colors ${
                                      isActive
                                        ? "border-accent bg-accent text-background"
                                        : "border-border text-on-surface-variant hover:border-accent hover:text-accent active:border-accent active:text-accent"
                                    }`}
                                    onClick={() => selectTag(isActive ? null : tag)}
                                    type="button"
                                  >
                                    {tag}
                                  </button>
                                </li>
                              );
                            })}
                        </ul>
                      ) : null}
                      <Link
                        className="mt-space-md flex min-h-12 w-full cursor-pointer items-center justify-center gap-space-sm border border-accent px-space-md font-mono text-mono-code uppercase tracking-[0.08em] text-accent transition-colors hover:bg-accent hover:text-background active:bg-accent active:text-background md:hidden"
                        href={localePath(post.href, locale)}
                      >
                        {t("Seguir leyendo")}
                        <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-space-md border-t border-border pt-space-sm font-mono text-mono-code uppercase text-on-surface-variant">
                      <span>{`{ ${t("TIEMPO DE LECTURA:")} ${post.readingTime} }`}</span>
                      <Link
                        className="hidden min-h-11 cursor-pointer items-center text-primary transition-colors hover:text-accent md:inline-flex"
                        href={localePath(post.href, locale)}
                      >
                        {t("[ LEER DOSSIER ]")}
                        <span className="text-accent">→</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-space-md border-t border-border pt-space-md font-mono text-mono-code text-on-surface-variant">
            <span className="text-accent">✦</span>
            <div className="flex items-center gap-space-sm">
              <button
                aria-label={t("Publicación anterior")}
                className="inline-flex min-h-11 min-w-11 items-center justify-center border border-border text-primary transition-colors hover:border-accent hover:text-accent disabled:pointer-events-none disabled:opacity-30"
                disabled={clampedIndex === 0}
                onClick={() => scrollToSlide(clampedIndex - 1)}
                type="button"
              >
                ←
              </button>
              <button
                aria-label={t("Publicación siguiente")}
                className="inline-flex min-h-11 min-w-11 items-center justify-center border border-border text-primary transition-colors hover:border-accent hover:text-accent disabled:pointer-events-none disabled:opacity-30"
                disabled={clampedIndex >= visiblePosts.length - 1}
                onClick={() => scrollToSlide(clampedIndex + 1)}
                type="button"
              >
                →
              </button>
            </div>
            <span>{`{ ${String(clampedIndex + 1).padStart(2, "0")} / ${String(visiblePosts.length).padStart(2, "0")} }`}</span>
          </div>
        </>
      )}
    </div>
  );
}
