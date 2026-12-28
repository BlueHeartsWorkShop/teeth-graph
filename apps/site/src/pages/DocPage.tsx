import { useEffect, useMemo, useState } from "react";
import { MarkdownView, parseMarkdown } from "../components/MarkdownView.js";
import { docSlugs, getDoc } from "../docs.js";
import { type Language, strings } from "../i18n.js";
import { docHref } from "../router.js";

function NotFound({ language }: { language: Language }) {
  const t = strings[language];
  return (
    <div className="page-width empty-page">
      <h1>{t.docs.notFound}</h1>
      <a className="button primary" href={docHref("api")}>
        {t.docs.back}
      </a>
    </div>
  );
}

export default function DocPage({
  slug,
  heading,
  language,
}: {
  slug: string;
  heading?: string | undefined;
  language: Language;
}) {
  const t = strings[language];
  const [query, setQuery] = useState("");
  const doc = getDoc(slug, language);
  const parsed = useMemo(() => parseMarkdown(doc?.body ?? ""), [doc?.body]);
  const slugs = docSlugs.filter((item) =>
    `${item} ${strings.en.docs.titles[item]} ${strings.ko.docs.titles[item]}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

  useEffect(() => {
    if (heading && parsed.headings.length > 0) document.getElementById(heading)?.scrollIntoView();
  }, [parsed, heading]);

  if (!doc) return <NotFound language={language} />;
  const sourceTitle = parsed.headings[0]?.level === 1 ? parsed.headings[0] : undefined;
  const contents = parsed.headings.filter((item) => item !== sourceTitle && item.level <= 3);

  return (
    <div className="page-width docs-layout">
      <aside className="docs-sidebar">
        <nav aria-label={t.docs.sections}>
          <h2>{t.docs.sections}</h2>
          <label className="sr-only" htmlFor="docs-filter">
            {t.docs.search}
          </label>
          <input
            id="docs-filter"
            type="search"
            value={query}
            placeholder={t.docs.placeholder}
            onChange={(event) => setQuery(event.target.value)}
          />
          <ul>
            {slugs.map((item) => (
              <li key={item}>
                <a href={docHref(item)} aria-current={slug === item ? "page" : undefined}>
                  {t.docs.titles[item]}
                </a>
              </li>
            ))}
          </ul>
          {slugs.length === 0 && <p role="status">{t.docs.noResults}</p>}
        </nav>
      </aside>
      <article className="doc-article">
        <h1 id={sourceTitle?.id}>{t.docs.titles[doc.slug]}</h1>
        {doc.body && language !== doc.language && <p className="notice">{t.docs.fallback}</p>}
        {doc.body ? (
          <div lang={doc.language}>
            <MarkdownView blocks={parsed.blocks.filter((block) => block !== sourceTitle)} slug={slug} t={t} />
          </div>
        ) : (
          <p>{t.docs.unavailable}</p>
        )}
      </article>
      {contents.length > 0 && (
        <aside className="docs-toc">
          <nav aria-label={t.docs.toc}>
            <h2>{t.docs.toc}</h2>
            <ul lang={doc.language}>
              {contents.map((item) => (
                <li key={item.id} className={item.level === 3 ? "nested" : undefined}>
                  <a href={docHref(slug, item.id)} aria-current={heading === item.id ? "location" : undefined}>
                    {item.text.replace(/[`*]/g, "")}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      )}
    </div>
  );
}
