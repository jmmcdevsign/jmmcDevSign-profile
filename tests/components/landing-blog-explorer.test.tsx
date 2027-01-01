import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";

import type { LandingCarouselPost } from "@/app/[locale]/_components/landing-blog-carousel";
import { LandingBlogExplorer } from "@/app/[locale]/_components/landing-blog-explorer";
import { LocaleProvider } from "@/app/lib/locale-context";

const posts: LandingCarouselPost[] = [1, 2].map((index) => ({
  category: "IA",
  date: "28 dic 2026",
  description: `Descripción ${index}`,
  hasVideo: index === 1,
  href: `/blog/post-${index}`,
  id: `post-${index}`,
  image: "/images/post.webp",
  imageAlt: `Imagen ${index}`,
  readingTime: "03 MIN",
  tags: index === 1 ? ["automatización"] : ["diseño"],
  title: `Publicación ${index}`,
}));

afterEach(() => {
  window.history.replaceState(null, "", "/");
});

it("applies the ?tag= filter from a post badge link to carousel and archive list", async () => {
  window.history.replaceState(null, "", "/es/?tag=automatizacion#blog");
  render(
    <LocaleProvider locale="es">
      <LandingBlogExplorer posts={posts} />
    </LocaleProvider>,
  );

  expect(await screen.findByText("1 publicación")).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Publicación 1" })).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Publicación 2" })).not.toBeInTheDocument();
  const archive = screen.getByRole("list", { name: "Archivo de publicaciones" });
  expect(within(archive).getByRole("link", { name: /Publicación 1/u })).toBeInTheDocument();
  expect(within(archive).queryByRole("link", { name: /Publicación 2/u })).not.toBeInTheDocument();
});

it("keeps the URL in sync when the chip filter changes", async () => {
  const user = userEvent.setup();
  window.history.replaceState(null, "", "/es/#blog");
  render(
    <LocaleProvider locale="es">
      <LandingBlogExplorer posts={posts} />
    </LocaleProvider>,
  );

  await user.click(screen.getByRole("button", { name: "diseño" }));
  expect(window.location.search).toBe("?tag=dise%C3%B1o");
  expect(window.location.hash).toBe("#blog");
  expect(screen.queryByRole("heading", { name: "Publicación 1" })).not.toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Todas" }));
  expect(window.location.search).toBe("");
  expect(screen.getByRole("heading", { name: "Publicación 1" })).toBeInTheDocument();
});
