/** Picks the caption for the language chosen in the toolbar. */
export function translate(locale: unknown, english: string, korean: string): string {
  return locale === "ko" ? korean : english;
}
