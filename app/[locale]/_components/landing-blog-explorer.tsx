"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import {
  collectCarouselTags,
  filterCarouselPosts,
  LandingBlogCarousel,
  normalizeTagKey,
  type LandingCarouselPost,
} from "@/app/[locale]/_components/landing-blog-carousel";
import { LandingBlogList } from "@/app/[locale]/_components/landing-blog-list";
import { localePath } from "@/app/lib/i18n";
import { useLocale } from "@/app/lib/locale-context";

/**
 * Owns the landing tag filter so the carousel and the archive list below it
 * always show the same publications. The filter is shareable through
 * `?tag=…#blog`, which is where the tag badges on a post page link to.
 */
export function LandingBlogExplorer({ posts }: Readonly<{ posts: readonly LandingCarouselPost[] }>) {
  const locale = useLocale();
  // A chip/badge tap wins over the URL until the visitor navigates back.
  const [selection, setSelection] = useState<{ tag: string | null } | null>(null);

  const subscribe = useCallback((onStoreChange: () => void) => {
    const handlePopState = () => {
      setSelection(null);
      onStoreChange();
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);
  const search = useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => "",
  );

  const urlTag = useMemo(() => {
    const requested = new URLSearchParams(search).get("tag");
    if (!requested) return null;
    return collectCarouselTags(posts).find((tag) => tag.key === normalizeTagKey(requested))?.label ?? null;
  }, [posts, search]);
  const activeTag = selection ? selection.tag : urlTag;

  const scrolledToBlog = useRef(false);
  useEffect(() => {
    if (scrolledToBlog.current || !urlTag || window.location.hash !== "#blog") return;
    scrolledToBlog.current = true;
    requestAnimationFrame(() => {
      document.getElementById("blog")?.scrollIntoView({ block: "start" });
    });
  }, [urlTag]);

  const handleTagChange = (tag: string | null) => {
    setSelection({ tag });
    const url = new URL(window.location.href);
    if (tag) url.searchParams.set("tag", tag);
    else url.searchParams.delete("tag");
    window.history.replaceState(window.history.state, "", url);
  };

  const visiblePosts = useMemo(() => filterCarouselPosts(posts, activeTag), [posts, activeTag]);

  return (
    <>
      <LandingBlogCarousel activeTag={activeTag} onTagChange={handleTagChange} posts={posts} />
      <LandingBlogList
        items={visiblePosts.map((post) => ({
          href: localePath(post.href, locale),
          id: post.id,
          meta: `${post.category} / ${post.readingTime}`,
          title: post.title,
        }))}
        key={activeTag ?? "all"}
      />
    </>
  );
}
