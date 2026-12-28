import type { ReactNode } from "react";
import { docSlugs } from "../docs.js";
import type { Copy, Language } from "../i18n.js";
import { docHref } from "../router.js";
import { CopyButton } from "./CopyButton.js";

type Heading = { type: "heading"; level: number; id: string; text: string };
export type Block =
  | Heading
  | { type: "paragraph"; text: string }
  | { type: "code"; language: string; text: string }
  | { type: "quote"; blocks: Block[] }
  | { type: "list"; ordered: boolean; start: number; items: Block[][] }
  | { type: "table"; header: string[]; rows: string[][] }
  | { type: "rule" };

const headingPattern = /^ {0,3}(#{1,6})\s+(.+?)\s*#*\s*$/;
const fencePattern = /^ {0,3}(`{3,}|~{3,})\s*([^\s]*)/;
const listPattern = /^( {0,3})([-+*]|\d+[.)])\s+(.*)$/;
const quotePattern = /^ {0,3}> ?/;
const rulePattern = /^ {0,3}(?:(?:-\s*){3,}|(?:\*\s*){3,}|(?:_\s*){3,})$/;
const tableDelimiter = /^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?\s*$|^\s*\|\s*:?-{3,}:?\s*\|\s*$/;
const inlinePattern =
  /\\([\\`*_[\]!~])|(`+)(.+?)\2(?!`)|(!?)\[([^\]]*)\]\(<?((?:[^\s()<>]|\([^()]*\))+)>?(?:\s+"[^"]*")?\)|(\*\*|__)(?=\S)(.+?\S|\S)\7|([*_])(?=\S)([^\n]+?\S|\S)\9/g;
const repository = "https://github.com/BlueHeartsWorkShop/teeth-graph";
const media = import.meta.glob<string>("../../../../docs/images/*.{svg,png,jpg,jpeg,webp,gif}", {
  query: "?url",
  import: "default",
  eager: true,
});

function tableCells(line: string) {
  return line
    .trim()
    .replace(/^\||(?<!\\)\|$/g, "")
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim().replace(/\\\|/g, "|"));
}

function headingId(text: string) {
  return (
    text
      .replace(/!?\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/<[^>]*>/g, "")
      .normalize("NFC")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\p{M}_\-\s]/gu, "")
      .trim()
      .replace(/\s+/g, "-") || "section"
  );
}

export function parseMarkdown(markdown: string) {
  const ids = new Set<string>();
  const headings: Heading[] = [];

  function parse(lines: string[]): Block[] {
    const blocks: Block[] = [];
    let index = 0;
    const at = (offset = 0) => lines[index + offset] ?? "";
    const startsBlock = (line: string) =>
      [headingPattern, fencePattern, listPattern, quotePattern, rulePattern].some((pattern) => pattern.test(line));

    while (index < lines.length) {
      const line = at();
      const fence = fencePattern.exec(line);
      const heading = headingPattern.exec(line);
      const marker = listPattern.exec(line);

      if (!line.trim()) {
        index++;
      } else if (fence?.[1]) {
        const end = new RegExp(`^ {0,3}${fence[1][0]}{${fence[1].length},}\\s*$`);
        const code: string[] = [];
        index++;
        while (index < lines.length && !end.test(at())) code.push(lines[index++] ?? "");
        if (index < lines.length) index++;
        blocks.push({ type: "code", language: fence[2] ?? "", text: code.join("\n") });
      } else if (heading?.[1] && heading[2]) {
        const base = headingId(heading[2]);
        let id = base;
        for (let suffix = 1; ids.has(id); suffix++) id = `${base}-${suffix}`;
        ids.add(id);
        const block: Heading = { type: "heading", level: heading[1].length, id, text: heading[2] };
        blocks.push(block);
        headings.push(block);
        index++;
      } else if (rulePattern.test(line)) {
        blocks.push({ type: "rule" });
        index++;
      } else if (quotePattern.test(line)) {
        const quote: string[] = [];
        while (quotePattern.test(at())) {
          quote.push(at().replace(quotePattern, ""));
          index++;
        }
        blocks.push({ type: "quote", blocks: parse(quote) });
      } else if (marker?.[2]) {
        const ordered = /^\d/.test(marker[2]);
        const indent = marker[1]?.length ?? 0;
        const items: Block[][] = [];
        let item: RegExpExecArray | null = marker;
        while (item?.[2] && /^\d/.test(item[2]) === ordered && item[1]?.length === indent) {
          const content = [item[3] ?? ""];
          const padding = item[0].length - (item[3]?.length ?? 0);
          index++;
          while (index < lines.length) {
            const next = at();
            if (!next.trim()) {
              if (!at(1).startsWith(" ".repeat(padding))) break;
              content.push("");
            } else if (next.startsWith(" ".repeat(padding))) {
              content.push(next.slice(padding));
            } else {
              break;
            }
            index++;
          }
          items.push(parse(content));
          if (!at().trim() && listPattern.test(at(1))) index++;
          item = listPattern.exec(at());
        }
        blocks.push({ type: "list", ordered, start: ordered ? Number.parseInt(marker[2], 10) : 1, items });
      } else if (line.includes("|") && tableDelimiter.test(at(1))) {
        const header = tableCells(line);
        const rows: string[][] = [];
        index += 2;
        while (at().includes("|") && !startsBlock(at())) {
          rows.push(tableCells(at()));
          index++;
        }
        blocks.push({ type: "table", header, rows });
      } else {
        const paragraph = [line.trim()];
        index++;
        while (at().trim() && !startsBlock(at()) && !(at().includes("|") && tableDelimiter.test(at(1)))) {
          paragraph.push(at().trim());
          index++;
        }
        blocks.push({ type: "paragraph", text: paragraph.join(" ") });
      }
    }

    return blocks;
  }

  const blocks = parse(markdown.replace(/\r\n?/g, "\n").split("\n"));
  return { blocks, headings };
}

function decodeAnchor(anchor: string) {
  try {
    return decodeURIComponent(anchor);
  } catch {
    return anchor;
  }
}

function markdownUrl(target: string, slug: string, image: boolean) {
  if (target.startsWith("#/")) return image ? undefined : target;
  if (target.startsWith("#")) return image ? undefined : docHref(slug, decodeAnchor(target.slice(1)));
  if (/^https?:\/\//i.test(target) || (!image && /^mailto:/i.test(target))) return target;
  if (/^[\w+.-]+:|^\/\/|[\\\s]/.test(target)) return undefined;

  const match = /^(?:\.\/|\.\.\/docs\/)?([\w-]+)(?:\.(en|ko))?\.md(?:#(.*))?$/i.exec(target);
  const key = match?.[1]?.toLowerCase();
  if (!image && key && docSlugs.some((candidate) => candidate === key)) {
    const language = match?.[2]?.toLowerCase() as Language | undefined;
    return docHref(key, match?.[3] ? decodeAnchor(match[3]) : undefined, language ?? (key === slug ? "en" : undefined));
  }

  const path = new URL(target, "https://example.invalid/docs/");
  const local = media[`../../../../${path.pathname.slice(1)}`];
  if (image && local) return `${local}${path.hash}`;
  return `${repository}/${image ? "raw" : "blob"}/main${path.pathname}${path.search}${path.hash}`;
}

function inline(text: string, slug: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let position = 0;
  for (const match of text.matchAll(inlinePattern)) {
    const [raw, escaped, , code, image, label, url, , bold, , italic] = match;
    const key = match.index;
    if (key > position) nodes.push(text.slice(position, key));
    if (escaped) nodes.push(escaped);
    else if (code !== undefined) nodes.push(<code key={key}>{code}</code>);
    else if (url && label !== undefined) {
      const href = markdownUrl(url, slug, image === "!");
      if (!href) nodes.push(label);
      else if (image) nodes.push(<img key={key} src={href} alt={label} loading="lazy" />);
      else
        nodes.push(
          <a key={key} href={href}>
            {inline(label, slug)}
          </a>,
        );
    } else if (bold) nodes.push(<strong key={key}>{inline(bold, slug)}</strong>);
    else if (italic) nodes.push(<em key={key}>{inline(italic, slug)}</em>);
    position = key + raw.length;
  }
  if (position < text.length) nodes.push(text.slice(position));
  return nodes;
}

export function MarkdownView({ blocks, slug, t }: { blocks: Block[]; slug: string; t: Copy }) {
  function render(blocks: Block[]): ReactNode {
    return blocks.map((block, index) => {
      const key = `${block.type}-${index}`;
      switch (block.type) {
        case "heading": {
          const Tag = (["h2", "h2", "h3", "h4", "h5", "h6"][block.level - 1] ?? "h6") as
            | "h2"
            | "h3"
            | "h4"
            | "h5"
            | "h6";
          return (
            <Tag key={key} id={block.id}>
              {inline(block.text, slug)}
            </Tag>
          );
        }
        case "paragraph":
          return <p key={key}>{inline(block.text, slug)}</p>;
        case "code":
          return (
            <div className="code-block" key={key}>
              <div className="code-toolbar">
                <span>{block.language}</span>
                <CopyButton value={block.text} t={t} />
              </div>
              <pre>
                <code>{block.text}</code>
              </pre>
            </div>
          );
        case "quote":
          return <blockquote key={key}>{render(block.blocks)}</blockquote>;
        case "list": {
          const Tag = block.ordered ? "ol" : "ul";
          return (
            <Tag key={key} start={block.ordered ? block.start : undefined}>
              {block.items.map((item, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: Markdown list items have positional identity.
                <li key={i}>
                  {item.length === 1 && item[0]?.type === "paragraph" ? inline(item[0].text, slug) : render(item)}
                </li>
              ))}
            </Tag>
          );
        }
        case "table":
          return (
            <div className="table-scroll" key={key}>
              <table>
                <thead>
                  <tr>
                    {block.header.map((cell, i) => (
                      // biome-ignore lint/suspicious/noArrayIndexKey: Markdown table columns have positional identity.
                      <th key={i} scope="col">
                        {inline(cell, slug)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: Markdown table rows have positional identity.
                    <tr key={i}>
                      {block.header.map((_, j) => (
                        // biome-ignore lint/suspicious/noArrayIndexKey: Markdown table columns have positional identity.
                        <td key={j}>{inline(row[j] ?? "", slug)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        case "rule":
          return <hr key={key} />;
      }
      return null;
    });
  }

  return <div className="markdown">{render(blocks)}</div>;
}
