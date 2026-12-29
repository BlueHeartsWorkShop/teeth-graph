import { useState } from "react";
import { CopyButton } from "../components/CopyButton.js";
import { HeroDemo } from "../components/HeroDemo.js";
import type { Copy } from "../i18n.js";
import { docHref } from "../router.js";

const managers = { pnpm: "pnpm add", npm: "npm install", yarn: "yarn add" };
const installPackages = [
  ["Core", "teeth-graph"],
  ["React", "teeth-graph-react"],
  ["Vue", "teeth-graph-vue"],
  ["Svelte", "teeth-graph-svelte"],
  ["Web Components", "teeth-graph-wc"],
  ["3D", "teeth-graph-3d"],
] as const;

const YAML_SPEC_EXAMPLE = `// 1. Save src/chart.yaml next to your component
// # yaml-language-server: $schema=https://blueheartsworkshop.github.io/teeth-graph/schema/teeth-chart-spec.schema.json
// version: 1
// dentition: permanent
// theme: clinical
// statuses:
//   "16": caries
//   "26": filled
//   "36": crown

// 2. Render with 1 prop (zero extra dependencies)
import chartYaml from "./chart.yaml?raw";
import { AnatomicalTeethGraph } from "@blueheartsworkshop/teeth-graph-react";

export function Chart() {
  return <AnatomicalTeethGraph spec={chartYaml} />;
}`;

function InstallBlock({ t }: { t: Copy }) {
  const [manager, setManager] = useState<keyof typeof managers>("pnpm");
  const [pkg, setPkg] = useState<(typeof installPackages)[number][1]>("teeth-graph");
  const command = `${managers[manager]} @blueheartsworkshop/${pkg}`;
  return (
    <section className="install-section" aria-labelledby="install-heading">
      <div>
        <h2 id="install-heading">{t.home.install}</h2>
        <p>{t.home.installInfo}</p>
      </div>
      <div className="install-card">
        <div className="install-controls">
          <fieldset className="segments" aria-label={t.home.manager}>
            {(Object.keys(managers) as (keyof typeof managers)[]).map((item) => (
              <button key={item} type="button" aria-pressed={manager === item} onClick={() => setManager(item)}>
                {item}
              </button>
            ))}
          </fieldset>
          <select
            aria-label={t.home.package}
            value={pkg}
            onChange={(event) => setPkg(event.target.value as typeof pkg)}
          >
            {installPackages.map(([name, value]) => (
              <option key={value} value={value}>
                {name}
              </option>
            ))}
          </select>
        </div>
        <div className="install-command">
          <pre>
            <code>{command}</code>
          </pre>
          <CopyButton t={t} value={command} />
        </div>
      </div>
    </section>
  );
}

export function HomePage({ t }: { t: Copy }) {
  const links = [
    [t.nav.storybook, "./storybook/"],
    [t.home.react, "./demo/"],
    [t.home.vue, "./demo-vue/"],
    [t.home.svelte, "./demo-svelte/"],
    [t.home.wc, "./demo-wc/"],
    [t.nav.docs, docHref("api")],
    [t.docs.titles["yaml-spec"], docHref("yaml-spec")],
    [t.nav.builder, "#/theme-builder"],
  ];

  return (
    <>
      <section className="hero">
        <div className="page-width hero-layout">
          <div className="hero-copy">
            <p className="eyebrow">{t.hero.eyebrow}</p>
            <h1>
              {t.hero.title}
              <br />
              <span>{t.hero.accent}</span>
            </h1>
            <p className="hero-description">{t.hero.description}</p>
            <div className="hero-actions">
              <a className="button primary" href={docHref("api")}>
                {t.hero.docs} <span aria-hidden="true">→</span>
              </a>
              <a className="button" href="#/theme-builder">
                {t.hero.builder}
              </a>
            </div>
          </div>
          <HeroDemo t={t} />
        </div>
      </section>
      <div className="page-width home-sections">
        <InstallBlock t={t} />
        <section className="install-section" aria-labelledby="yaml-spec-heading">
          <div>
            <h2 id="yaml-spec-heading">{t.home.yaml.title}</h2>
            <p>{t.home.yaml.description}</p>
            <p>{t.home.yaml.note}</p>
            <div className="hero-actions">
              <a className="button primary" href={docHref("yaml-spec")}>
                {t.home.yaml.link} <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
          <div className="install-card">
            <div className="install-command">
              <pre>
                <code>{YAML_SPEC_EXAMPLE}</code>
              </pre>
              <CopyButton t={t} value={YAML_SPEC_EXAMPLE} />
            </div>
          </div>
        </section>
        <section className="feature-section">
          <h2>{t.home.features}</h2>
          <div className="feature-grid">
            {t.home.featureItems.map(([name, description]) => (
              <article key={name}>
                <h3>{name}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="resource-section">
          <h2>{t.home.resources}</h2>
          <ul>
            {links.map(([label, href]) => (
              <li key={href}>
                <a href={href}>
                  {label} <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
