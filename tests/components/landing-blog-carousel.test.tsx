import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { LandingBlogCarousel, type LandingCarouselPost } from "@/app/[locale]/_components/landing-blog-carousel";
import { LocaleProvider } from "@/app/lib/locale-context";

const posts: LandingCarouselPost[] = [1, 2, 3].map((index) => ({
  category: "IA",
  date: "28 dic 2026",
  description: `Descripción ${index}`,
  href: `/blog/post-${index}`,
  id: `post-${index}`,
  image: "/images/post.webp",
  imageAlt: `Imagen ${index}`,
  readingTime: "3 min",
  title: `Publicación ${index}`,
}));

function swipe(element: HTMLElement, fromX: number, toX: number) {
  fireEvent.pointerDown(element, { button: 0, clientX: fromX, clientY: 100, isPrimary: true, pointerId: 1, pointerType: "touch" });
  fireEvent.pointerMove(element, { clientX: toX, clientY: 104, isPrimary: true, pointerId: 1, pointerType: "touch" });
  fireEvent.pointerUp(element, { clientX: toX, clientY: 104, isPrimary: true, pointerId: 1, pointerType: "touch" });
}

it("passes publications by dragging left and right, ignoring short drags", async () => {
  render(<LocaleProvider locale="es"><LandingBlogCarousel posts={posts} /></LocaleProvider>);
  const area = screen.getByTestId("landing-publications-swipe");
  expect(area).toHaveClass("touch-pan-y");
  expect(screen.getByRole("heading", { name: "Publicación 1" })).toBeInTheDocument();

  swipe(area, 200, 180);
  expect(screen.getByRole("heading", { name: "Publicación 1" })).toBeInTheDocument();

  swipe(area, 220, 120);
  expect(await screen.findByRole("heading", { name: "Publicación 2" })).toBeInTheDocument();

  swipe(area, 120, 220);
  expect(await screen.findByRole("heading", { name: "Publicación 1" })).toBeInTheDocument();
});
