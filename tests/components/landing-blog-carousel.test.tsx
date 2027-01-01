import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import {
  collectCarouselTags,
  filterCarouselPosts,
  LandingBlogCarousel,
  normalizeTagKey,
  type LandingCarouselPost,
} from "@/app/[locale]/_components/landing-blog-carousel";
import { LocaleProvider } from "@/app/lib/locale-context";

const posts: LandingCarouselPost[] = [
  {
    category: "IA",
    date: "28 dic 2026",
    description: "Descripción 1",
    hasVideo: true,
    href: "/blog/post-1",
    id: "post-1",
    image: "/images/post.webp",
    imageAlt: "Imagen 1",
    readingTime: "03 MIN",
    tags: ["agentes", "automatización"],
    title: "Publicación 1",
  },
  {
    category: "IA",
    date: "27 dic 2026",
    description: "Descripción 2",
    hasVideo: false,
    href: "/blog/post-2",
    id: "post-2",
    image: "/images/post.webp",
    imageAlt: "Imagen 2",
    readingTime: "04 MIN",
    tags: ["agentes"],
    title: "Publicación 2",
  },
  {
    category: "Diseño",
    date: "26 dic 2026",
    description: "Descripción 3",
    hasVideo: false,
    href: "/blog/post-3",
    id: "post-3",
    image: "/images/post.webp",
    imageAlt: "Imagen 3",
    readingTime: "05 MIN",
    tags: ["diseño", "Agentes"],
    title: "Publicación 3",
  },
];

function renderCarousel(locale: "es" | "en" = "es") {
  return render(
    <LocaleProvider locale={locale}>
      <LandingBlogCarousel posts={posts} />
    </LocaleProvider>,
  );
}

describe("landing tag helpers", () => {
  it("matches tags across case and accents and counts each post once", () => {
    expect(normalizeTagKey(" Automatización ")).toBe("automatizacion");
    expect(collectCarouselTags(posts)).toEqual([
      { count: 3, key: "agentes", label: "agentes" },
      { count: 1, key: "automatizacion", label: "automatización" },
      { count: 1, key: "diseno", label: "diseño" },
    ]);
    expect(filterCarouselPosts(posts, "AUTOMATIZACION").map((post) => post.id)).toEqual(["post-1"]);
    expect(filterCarouselPosts(posts, null)).toHaveLength(3);
  });
});

describe("landing publications carousel", () => {
  it("renders a scroll-snap track with Todas plus one chip per tag", () => {
    renderCarousel();
    const track = screen.getByTestId("landing-publications-swipe");
    expect(track).toHaveClass("snap-x", "snap-mandatory", "overflow-x-auto");
    expect(track.children).toHaveLength(3);
    expect(track.children[0]).toHaveClass("snap-start", "w-[88%]");
    expect(screen.getByRole("button", { name: "Todas" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "automatización" })).toBeInTheDocument();
    expect(screen.getByText("{ VIDEO }")).toBeInTheDocument();
    expect(screen.getByText("3 publicaciones")).toBeInTheDocument();
  });

  it("filters by chip, resets with Todas and by tapping the active chip again", async () => {
    const user = userEvent.setup();
    renderCarousel();

    await user.click(screen.getByRole("button", { name: "automatización" }));
    expect(screen.getByRole("heading", { name: "Publicación 1" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Publicación 2" })).not.toBeInTheDocument();
    expect(screen.getByText("1 publicación")).toBeInTheDocument();
    expect(screen.getByText("{ 01 / 01 }")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Todas" }));
    expect(screen.getByRole("heading", { name: "Publicación 3" })).toBeInTheDocument();

    const chip = screen.getByRole("button", { name: "diseño" });
    await user.click(chip);
    expect(screen.queryByRole("heading", { name: "Publicación 1" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "diseño" }));
    expect(screen.getByRole("heading", { name: "Publicación 1" })).toBeInTheDocument();
  });

  it("filters when a tag badge on a slide is tapped", async () => {
    const user = userEvent.setup();
    renderCarousel();
    const thirdSlide = screen.getByRole("group", { name: /3 de 3: Publicación 3/u });

    await user.click(within(thirdSlide).getByRole("button", { name: "Filtrar por el tag diseño" }));

    expect(screen.getByRole("heading", { name: "Publicación 3" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Publicación 1" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "diseño" })).toHaveAttribute("aria-pressed", "true");
  });

  it("moves with the arrows and disables them at both ends", async () => {
    const user = userEvent.setup();
    renderCarousel();
    const track = screen.getByTestId("landing-publications-swipe");
    track.scrollTo = vi.fn();
    const previous = screen.getByRole("button", { name: "Publicación anterior" });
    const next = screen.getByRole("button", { name: "Publicación siguiente" });
    expect(previous).toBeDisabled();

    await user.click(next);
    expect(screen.getByText("{ 02 / 03 }")).toBeInTheDocument();
    expect(track.scrollTo).toHaveBeenCalled();
    expect(previous).toBeEnabled();

    await user.click(next);
    expect(screen.getByText("{ 03 / 03 }")).toBeInTheDocument();
    expect(next).toBeDisabled();

    await user.click(previous);
    expect(screen.getByText("{ 02 / 03 }")).toBeInTheDocument();
  });

  it("drags with the mouse without hijacking the read dossier link", () => {
    renderCarousel();
    const track = screen.getByTestId("landing-publications-swipe");
    const setPointerCapture = vi.fn();
    track.setPointerCapture = setPointerCapture;
    track.hasPointerCapture = vi.fn(() => false);

    const dossier = screen.getAllByRole("link", { name: /LEER DOSSIER/u })[0];
    expect(dossier).toHaveAttribute("href", "/es/blog/post-1");
    fireEvent.pointerDown(dossier, { button: 0, clientX: 200, clientY: 100, isPrimary: true, pointerId: 2, pointerType: "mouse" });
    fireEvent.pointerMove(dossier, { clientX: 120, clientY: 100, isPrimary: true, pointerId: 2, pointerType: "mouse" });
    fireEvent.pointerUp(dossier, { clientX: 120, clientY: 100, isPrimary: true, pointerId: 2, pointerType: "mouse" });
    expect(setPointerCapture).not.toHaveBeenCalled();
    expect(track.scrollLeft).toBe(0);

    fireEvent.pointerDown(track, { button: 0, clientX: 220, clientY: 100, isPrimary: true, pointerId: 3, pointerType: "mouse" });
    expect(setPointerCapture).not.toHaveBeenCalled();
    fireEvent.pointerMove(track, { clientX: 120, clientY: 102, isPrimary: true, pointerId: 3, pointerType: "mouse" });
    expect(setPointerCapture).toHaveBeenCalledWith(3);
    expect(track.scrollLeft).toBe(100);
    fireEvent.pointerUp(track, { clientX: 120, clientY: 102, isPrimary: true, pointerId: 3, pointerType: "mouse" });
    // Releasing a deliberate drag settles on the next slide.
    expect(screen.getByText("{ 02 / 03 }")).toBeInTheDocument();
  });

  it("keeps touch swipe native so scroll-snap handles it on mobile", () => {
    renderCarousel();
    const track = screen.getByTestId("landing-publications-swipe");
    expect(track).toHaveClass("[touch-action:pan-x_pan-y]");
    fireEvent.pointerDown(track, { button: 0, clientX: 220, clientY: 100, isPrimary: true, pointerId: 4, pointerType: "touch" });
    fireEvent.pointerMove(track, { clientX: 120, clientY: 102, isPrimary: true, pointerId: 4, pointerType: "touch" });
    expect(track.scrollLeft).toBe(0);
    // Mobile read-more stays a full-width tap target inside every slide.
    const readMore = screen.getAllByRole("link", { name: /Seguir leyendo/u });
    expect(readMore[0]).toHaveClass("min-h-12", "w-full", "md:hidden");
    expect(readMore[0]).toHaveAttribute("href", "/es/blog/post-1");
  });

  it("shows desktop buttons to scroll the tags row", async () => {
    const user = userEvent.setup();
    renderCarousel();
    const previous = screen.getByTestId("tags-scroll-previous");
    const next = screen.getByTestId("tags-scroll-next");
    expect(previous).toHaveClass("hidden", "lg:inline-flex");
    expect(next).toHaveClass("hidden", "lg:inline-flex");
    const group = screen.getByRole("group", { name: "Filtrar publicaciones por tag" });
    Object.defineProperties(group, {
      clientWidth: { configurable: true, value: 300 },
      scrollWidth: { configurable: true, value: 900 },
    });
    group.scrollBy = vi.fn();
    fireEvent.scroll(group);
    expect(next).toBeEnabled();
    await user.click(next);
    expect(group.scrollBy).toHaveBeenCalledWith(expect.objectContaining({ left: 240 }));
  });

  it("speaks english in the english landing", () => {
    renderCarousel("en");
    expect(screen.getByRole("button", { name: "All" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Filter posts by tag" })).toBeInTheDocument();
    expect(screen.getByText("3 posts")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /READ DOSSIER/u })[0]).toHaveAttribute("href", "/en/blog/post-1");
  });
});
