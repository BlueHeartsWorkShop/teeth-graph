export type Locale = "en" | "ko";

export function getLocale(value: unknown): Locale {
  return value === "ko" ? "ko" : "en";
}

/** Accepts Storybook's globals.locale, with English as the fallback. */
export function translate(locale: unknown, english: string, korean: string): string {
  return getLocale(locale) === "ko" ? korean : english;
}

export function getTranslator(locale: unknown) {
  return (english: string, korean: string) => translate(locale, english, korean);
}
