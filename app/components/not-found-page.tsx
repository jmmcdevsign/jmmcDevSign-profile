"use client";

import Link from "next/link";
import { useLayoutEffect, useState, useSyncExternalStore } from "react";
import { syncPageTheme } from "@/app/[locale]/_components/theme-selector";
import type { Locale } from "@/app/lib/i18n";
import { servicesPath } from "@/app/lib/services-paths";
import styles from "./not-found-page.module.css";

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
}

function readLocale(): Locale {
  return window.location.pathname.split("/")[1] === "en" ? "en" : "es";
}

export function NotFoundPage() {
  // A rewrite to /_not-found shares one static document across both languages.
  const pathLocale = useSyncExternalStore(subscribe, readLocale, () => "es" as const);
  const [language, setLanguage] = useState<Locale>();
  const locale = language ?? pathLocale;
  const es = locale === "es";
  const home = `/${locale}`;

  useLayoutEffect(syncPageTheme, []);
  useLayoutEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <main className={styles.page} lang={locale}>
      <header className={styles.header}>
        <Link href={home}><span>{"{JM}"}</span> JMMC DevSign</Link>
        <button type="button" onClick={() => setLanguage(es ? "en" : "es")} lang={es ? "en" : "es"}>
          {es ? "English" : "Español"}
        </button>
      </header>
      <div className={styles.content}>
        <div className={styles.number} aria-hidden="true">
          4
          <svg viewBox="0 0 160 204" fill="none" stroke="currentColor">
            <rect x="17" y="12" width="126" height="180" rx="63" strokeWidth="21" />
            <path d="M80 0V204M0 102H160" strokeDasharray="3 4" />
            <path d="M54 102H106M80 76V128" strokeWidth="3" />
            <circle cx="80" cy="102" r="15" />
          </svg>
          4
        </div>
        <div className={styles.message}>
          <p className={styles.code}>[ Error 404 ]</p>
          <h1>{es ? "Página no encontrada" : "Page not found"}</h1>
          <p>{es ? "El enlace ha cambiado o la página ya no existe." : "The link has changed or the page no longer exists."}</p>
          <Link className={styles.home} href={home}>
            <span aria-hidden="true">←</span> {es ? "Volver al inicio" : "Back to home"}
          </Link>
        </div>
      </div>
      <nav className={styles.links} aria-label={es ? "Otras páginas" : "Explore"}>
        <Link href={servicesPath(locale)}>{es ? "Servicios" : "Services"} <span aria-hidden="true">↗</span></Link>
        <Link href={`${home}/demos`}>Demos <span aria-hidden="true">↗</span></Link>
        <Link href={`${home}/blog`}>Blog <span aria-hidden="true">↗</span></Link>
      </nav>
    </main>
  );
}
