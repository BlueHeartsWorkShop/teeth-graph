import { useSyncExternalStore } from "react";
import type { Language } from "./i18n.js";

export type Route =
  | { page: "home" }
  | { page: "docs"; slug: string; heading?: string; language?: Language }
  | { page: "theme-builder" }
  | { page: "not-found" };

function readHash() {
  return window.location.hash;
}

function subscribe(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}

export function docHref(slug: string, heading?: string, language?: Language) {
  return `#/docs/${slug}${language ? `?lang=${language}` : ""}${heading ? `#${encodeURIComponent(heading)}` : ""}`;
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, readHash);
  if (hash === "" || hash === "#/") return { page: "home" };
  if (hash === "#/theme-builder") return { page: "theme-builder" };
  const match = /^#\/docs\/([\w-]+)\/?(?:\?lang=(en|ko))?(?:#(.+))?$/.exec(hash);
  if (match?.[1]) {
    try {
      return {
        page: "docs",
        slug: match[1],
        ...(match[2] ? { language: match[2] as Language } : {}),
        ...(match[3] ? { heading: decodeURIComponent(match[3]) } : {}),
      };
    } catch {
      return { page: "not-found" };
    }
  }
  return { page: "not-found" };
}
