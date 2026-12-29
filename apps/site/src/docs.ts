import type { Language } from "./i18n.js";

export const docSlugs = [
  "api",
  "yaml-spec",
  "clinical-charting",
  "theming",
  "frameworks",
  "3d",
  "storybook",
  "architecture",
  "accessibility",
  "troubleshooting",
  "releasing",
] as const;

export type DocSlug = (typeof docSlugs)[number];

const appDocs = import.meta.glob<string>("../../docs/*.md", { query: "?raw", import: "default", eager: true });
const repoDocs = import.meta.glob<string>("../../../docs/*.md", { query: "?raw", import: "default", eager: true });

function indexDocs(files: Record<string, string>) {
  const index = new Map<string, string>();
  for (const [path, text] of Object.entries(files)) {
    const file = path
      .slice(path.lastIndexOf("/") + 1, -3)
      .toLowerCase()
      .replace(/\.en$/, "");
    if (text.trim()) index.set(file, text);
  }
  return index;
}

const root = indexDocs(repoDocs);
const workspace = indexDocs(appDocs);

function documentBody(key: string) {
  return root.get(key) ?? workspace.get(key);
}

export function getDoc(slug: string, language: Language) {
  const key = docSlugs.find((candidate) => candidate === slug);
  if (!key) return undefined;

  const english = documentBody(key);
  const korean = language === "ko" ? documentBody(`${key}.ko`) : undefined;
  return { slug: key, body: korean ?? english, language: korean ? "ko" : "en" } as const;
}
