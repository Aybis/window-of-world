import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const require = createRequire(import.meta.url);
// Next bundles stylesheet imports; Node has to be told to skip them.
require.extensions[".css"] = () => {};
const { Provider } = require("react-redux");
const { configureStore } = require("@reduxjs/toolkit");
const { default: studyReducer } = require("../app/store/slices/studySlice.ts");
const { WorldRealmExplorer } = require("../app/components/WorldRealmExplorer.tsx");
const { getLocale } = require("../app/i18n/config.ts");

const realm = {
  slug: "kosong",
  title: "Empty World",
  subtitle: "s",
  description: "d",
  groupName: "g",
  iconName: "Heart",
  accentColor: "#000",
  translations: { id: { title: "Dunia Kosong" } },
};

function render(code) {
  const store = configureStore({ reducer: { study: studyReducer } });
  const explorer = createElement(WorldRealmExplorer, {
    locale: getLocale(code),
    realm,
    specimens: [],
    allRealms: [],
  });
  return renderToStaticMarkup(createElement(Provider, { store }, explorer));
}

test("an empty realm keeps the top bar and says there are no pages", () => {
  for (const [code, title, line] of [
    ["id", "Dunia Kosong", "Belum ada halaman di dunia ini."],
    ["en", "Empty World", "No pages in this world yet."],
    ["fr", "Empty World", "No pages in this world yet."],
  ]) {
    const html = render(code);
    assert.match(html, new RegExp(`href="/${code}\\?open=1"`));
    assert.ok(html.includes(title), code);
    assert.ok(html.includes(line), code);
    assert.doesNotMatch(html, /specimen=/);
  }
});
