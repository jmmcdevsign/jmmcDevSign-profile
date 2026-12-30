import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  robots: { follow: false, index: false },
  title: "Página no encontrada | Juanma Molins",
};

export default function NotFound() {
  return (
    <main className="mx-auto grid w-full max-w-[var(--layout-content-max)] gap-space-lg px-margin py-space-2xl sm:px-margin-tablet lg:px-margin-desktop">
      <p className="font-mono text-mono-code uppercase tracking-[0.16em] text-accent">{"{ 404 }"}</p>
      <h1 className="font-headline text-headline-lg uppercase text-primary">
        Página no encontrada / Page not found
      </h1>
      <p className="max-w-2xl text-body-lg text-on-surface-variant">
        La dirección no existe o se ha movido. The address does not exist or has moved.
      </p>
      <nav aria-label="404" className="flex flex-wrap gap-space-md font-mono text-mono-code uppercase">
        <Link className="text-primary underline underline-offset-4 hover:text-accent" href="/es">
          [ Inicio ]
        </Link>
        <Link className="text-primary underline underline-offset-4 hover:text-accent" href="/es/blog">
          [ Blog ]
        </Link>
        <Link className="text-primary underline underline-offset-4 hover:text-accent" href="/en">
          [ Home ]
        </Link>
        <Link className="text-primary underline underline-offset-4 hover:text-accent" href="/en/blog">
          [ Blog EN ]
        </Link>
      </nav>
    </main>
  );
}
