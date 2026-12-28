import type { Decorator, Preview } from "@storybook/react-vite";
import { createElement } from "react";
import "@blueheartsworkshop/teeth-graph-react/styles.css";
import { getLocale } from "../src/i18n.js";
import "./preview.css";

const withLocaleAndScheme: Decorator = (Story, { globals }) => {
  const scheme = String(globals.scheme ?? "system");
  const className = scheme === "system" ? "sb-scheme" : `sb-scheme tg--${scheme}`;
  return createElement(
    "div",
    // Remount on a scheme change, because a canvas reads its color only when it is painted.
    { key: scheme, className, lang: getLocale(globals.locale) },
    createElement(Story),
  );
};

const preview: Preview = {
  decorators: [withLocaleAndScheme],
  globalTypes: {
    locale: {
      description: "Language",
      toolbar: {
        title: "Language",
        icon: "globe",
        items: [
          { value: "en", title: "English (EN)" },
          { value: "ko", title: "한국어 (KO)" },
        ],
        dynamicTitle: true,
      },
    },
    scheme: {
      description: "Color scheme",
      toolbar: {
        title: "Color scheme",
        icon: "contrast",
        items: [
          { value: "system", title: "System" },
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { locale: "en", scheme: "system" },
  parameters: { layout: "centered" },
};

export default preview;
