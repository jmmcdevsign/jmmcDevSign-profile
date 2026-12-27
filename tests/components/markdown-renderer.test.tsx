import { fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/image", () => ({
  default: ({ alt, ...props }: React.ImgHTMLAttributes<HTMLImageElement>) => createElement("img", { alt: alt ?? "", ...props }),
}));

import { MarkdownRenderer } from "@/app/[locale]/blog/markdown/markdown-renderer";

describe("MarkdownRenderer", () => {
  it("renders the Markdown syntax exposed by the editor toolbar", () => {
    render(
      <MarkdownRenderer
        markdown={"# Encabezado\n\nTexto **fuerte** y *énfasis* con `código`.\n\n[Documentación](https://example.com)\n\n> Una cita\n\n![Portada](/assets/landing/Retrato.png)\n\n---"}
      />,
    );

    expect(screen.getByRole("heading", { name: "Encabezado" })).toBeInTheDocument();
    expect(screen.getByText("fuerte")).toBeInTheDocument();
    expect(screen.getByText("énfasis")).toBeInTheDocument();
    expect(screen.getByText("código")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Documentación" })).toHaveAttribute("href", "https://example.com");
    expect(screen.getByText("Una cita")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Portada" })).toHaveAttribute("src", "/assets/landing/Retrato.png");
    expect(document.querySelector("hr")).toBeInTheDocument();
  });

  it("renders long videos full width in 16:9 and Shorts vertical", () => {
    render(
      <MarkdownRenderer
        markdown={"::youtube[b5yQloRESiw]\n\nhttps://www.youtube.com/shorts/REtjSxuY2oo"}
      />,
    );

    const longVideo = document.querySelector('[data-youtube-variant="landscape"]');
    const shortVideo = document.querySelector('[data-youtube-variant="short"]');
    expect(longVideo).toHaveClass("aspect-video", "w-full");
    expect(longVideo).not.toHaveClass("max-w-sm");
    expect(shortVideo).toHaveClass("aspect-[9/16]", "max-w-sm", "mx-auto");
  });

  it("shows the poster in the video orientation before playing", () => {
    render(
      <MarkdownRenderer
        markdown={"https://www.youtube.com/watch?v=b5yQloRESiw\n\nhttps://www.youtube.com/shorts/REtjSxuY2oo"}
      />,
    );

    const longPoster = document.querySelector('[data-youtube-poster="landscape"]');
    expect(longPoster).toHaveAttribute("src", "https://i.ytimg.com/vi/b5yQloRESiw/maxresdefault.jpg");
    expect(longPoster).toHaveClass("h-full", "w-full", "object-cover");
    expect(longPoster).toHaveAttribute("width", "1280");
    expect(longPoster).toHaveAttribute("height", "720");

    const shortPoster = document.querySelector('[data-youtube-poster="short"]');
    expect(shortPoster).toHaveAttribute("src", "https://i.ytimg.com/vi/REtjSxuY2oo/oardefault.jpg");
    expect(shortPoster).toHaveClass("h-full", "w-full", "object-cover");
    expect(shortPoster).toHaveAttribute("width", "720");
    expect(shortPoster).toHaveAttribute("height", "1280");
  });

  it("falls back to a lower resolution poster when the large one is missing", () => {
    render(<MarkdownRenderer markdown="::youtube[b5yQloRESiw]" />);

    const poster = document.querySelector('[data-youtube-poster="landscape"]');
    if (!poster) throw new Error("poster not rendered");
    fireEvent.error(poster);
    expect(document.querySelector('[data-youtube-poster="landscape"]'))
      .toHaveAttribute("src", "https://i.ytimg.com/vi/b5yQloRESiw/hqdefault.jpg");
  });

  it("detects youtu.be, /live/ and mobile YouTube URLs as landscape videos", () => {
    render(
      <MarkdownRenderer
        markdown={"https://youtu.be/b5yQloRESiw\n\nhttps://www.youtube.com/live/b5yQloRESiw\n\nhttps://m.youtube.com/watch?v=b5yQloRESiw"}
      />,
    );

    expect(document.querySelectorAll('[data-youtube-variant="landscape"]')).toHaveLength(3);
    expect(document.querySelector('[data-youtube-variant="short"]')).not.toBeInTheDocument();
  });

  it("discards raw HTML and unsafe link or image schemes", () => {
    render(
      <MarkdownRenderer
        markdown={"<script>alert('xss')</script>\n\n[Enlace inseguro](javascript:alert('xss'))\n\n![Imagen insegura](data:text/html,alert('xss'))"}
      />,
    );

    expect(document.querySelector("script")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Enlace inseguro" })).not.toBeInTheDocument();
    expect(screen.queryByRole("img", { name: "Imagen insegura" })).not.toBeInTheDocument();
    expect(document.body.innerHTML).not.toContain("<script");
  });
});
