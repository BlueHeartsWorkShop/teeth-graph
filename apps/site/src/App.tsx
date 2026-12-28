import { lazy, Suspense, useEffect, useRef } from "react";
import { type Language, strings, useLanguage } from "./i18n.js";
import { HomePage } from "./pages/HomePage.js";
import { ThemeBuilderPage } from "./pages/ThemeBuilderPage.js";
import { docHref, useRoute } from "./router.js";

const DocPage = lazy(() => import("./pages/DocPage.js"));

const repo = "https://github.com/BlueHeartsWorkShop/teeth-graph";

export function App() {
  const route = useRoute();
  const [language, setLanguage] = useLanguage();
  const t = strings[language];
  const main = useRef<HTMLElement>(null);
  const docTitle =
    route.page === "docs" && Object.hasOwn(t.docs.titles, route.slug)
      ? t.docs.titles[route.slug as keyof typeof t.docs.titles]
      : undefined;
  const pageKey = route.page === "docs" ? route.slug : route.page;
  const routeLanguage = route.page === "docs" ? route.language : undefined;
  const heading = route.page === "docs" ? route.heading : undefined;
  const title =
    route.page === "home"
      ? `Teeth Graph — ${t.hero.title} ${t.hero.accent}`
      : `${docTitle ?? (route.page === "theme-builder" ? t.builder.title : t.docs.notFound)} | Teeth Graph`;
  const description = route.page === "theme-builder" ? t.builder.description : t.hero.description;

  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [title, description]);

  useEffect(() => {
    if (!routeLanguage) return;
    setLanguage(routeLanguage);
    // Consume the URL hint so the header switcher can change the language again.
    if (route.page === "docs") window.location.replace(docHref(pageKey, heading));
  }, [routeLanguage, setLanguage, route.page, pageKey, heading]);

  useEffect(() => {
    if (pageKey && !heading) window.scrollTo(0, 0);
  }, [pageKey, heading]);

  return (
    <>
      {/* The hash is reserved for routing, so move focus directly. */}
      {/* biome-ignore lint/a11y/useValidAnchor: This link navigates to the main landmark without changing the route. */}
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          main.current?.focus();
        }}
      >
        {t.skip}
      </a>
      <header className="site-header">
        <div className="page-width header-inner">
          <a className="brand" href="#/" aria-label={`Teeth Graph · ${t.nav.home}`}>
            <span className="brand-mark" aria-hidden="true">
              ✣
            </span>{" "}
            Teeth Graph
          </a>
          <nav className="main-nav" aria-label={t.nav.primary}>
            <a href={docHref("api")} aria-current={route.page === "docs" ? "page" : undefined}>
              {t.nav.docs}
            </a>
            <a href="#/theme-builder" aria-current={route.page === "theme-builder" ? "page" : undefined}>
              {t.nav.builder}
            </a>
            <a href="./storybook/">{t.nav.storybook}</a>
          </nav>
          <div className="header-actions">
            <a href={repo}>
              {t.nav.github} <span aria-hidden="true">↗</span>
            </a>
            <select
              className="language-select"
              aria-label={t.nav.language}
              value={language}
              onChange={(event) => setLanguage(event.target.value as Language)}
            >
              <option value="en" lang="en">
                EN
              </option>
              <option value="ko" lang="ko">
                한국어
              </option>
            </select>
          </div>
        </div>
      </header>
      <main id="main-content" ref={main} tabIndex={-1}>
        {route.page === "home" && <HomePage t={t} />}
        {(route.page === "docs" || route.page === "not-found") && (
          <Suspense
            fallback={
              <p className="page-width empty-page" role="status">
                {t.docs.loading}
              </p>
            }
          >
            <DocPage slug={route.page === "docs" ? route.slug : ""} heading={heading} language={language} />
          </Suspense>
        )}
        {route.page === "theme-builder" && <ThemeBuilderPage t={t} />}
      </main>
      <footer className="site-footer">
        <div className="page-width">
          <a href="#/">Teeth Graph</a>
          <a href={repo}>
            {t.nav.github} <span aria-hidden="true">↗</span>
          </a>
        </div>
      </footer>
    </>
  );
}
