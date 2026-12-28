import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const require = createRequire(import.meta.url);
require.extensions[".css"] = () => {};
const { Provider } = require("react-redux");
const { configureStore } = require("@reduxjs/toolkit");
const { default: studyReducer } = require("../app/store/slices/studySlice.ts");
const { RealmThreeViewer } = require("../app/components/RealmThreeViewer.tsx");
const { WorldRealmExplorer } = require("../app/components/WorldRealmExplorer.tsx");
const { getLocale } = require("../app/i18n/config.ts");
const { HUB_TITLES, hubRealmTitle } = require("../app/components/realmTitle.ts");
const { default: BundledNotice } = require("../app/admin/components/BundledNotice.tsx");
const { shownRealm, shownSpecimen } = require("../app/admin/lib/shown.ts");
const { shownHint } = require("../app/admin/lib/form.ts");
const { SEED_REALMS, SEED_SPECIMENS } = require("../db/seed-data.ts");

const seedRealm = (slug) => ({ id: 1, ...SEED_REALMS.find((r) => r.slug === slug), translations: null });

test("the hub override gives way to an edited title", () => {
  for (const [slug, { bundled, hub }] of Object.entries(HUB_TITLES)) {
    assert.equal(seedRealm(slug).title, bundled);
    assert.equal(hubRealmTitle({ slug, title: bundled }, bundled, "en"), hub);
    assert.equal(hubRealmTitle({ slug, title: "Renamed" }, "Renamed", "en"), "Renamed");
    assert.equal(hubRealmTitle({ slug, title: bundled }, "Terjemahan", "id"), "Terjemahan");
  }
});

test("both code-backed realms warn that edits and uploads do not show", () => {
  for (const realm of ["anatomy", "seeds"]) {
    const html = renderToStaticMarkup(createElement(BundledNotice, { realm }));
    assert.match(html, new RegExp(`/${realm} masih memakai data bawaan`));
    assert.match(html, /\.glb/);
  }
  assert.equal(renderToStaticMarkup(createElement(BundledNotice, { realm: "plants" })), "");
});

test("hints show the Indonesian text from code, ignoring saved translations", () => {
  assert.equal(shownRealm({ ...seedRealm("planets"), translations: { id: { title: "Lain" } } }).title, shownRealm(seedRealm("planets")).title);
  assert.notEqual(shownRealm(seedRealm("planets")).title, seedRealm("planets").title);
  const row = { id: 1, ...SEED_SPECIMENS.find((s) => s.slug === "cheetah"), translations: { id: { name: "Lain" } } };
  const shown = shownSpecimen(row);
  assert.equal(shown.name, "Citah");
  assert.notEqual(shown.facts[0].label, row.facts[0].label);
  assert.ok(shown.hotspots[row.hotspots[0].id].detail);

  assert.equal(shownHint("", "Citah"), "Sekarang tampil: Citah");
  assert.equal(shownHint("Lain", "Citah"), "Kalau dikosongkan: Citah");
  assert.equal(shownHint("", ""), undefined);
});

test("a new planet page shows its picture instead of the solar system or a globe", () => {
  const realm = seedRealm("planets");
  const added = {
    ...SEED_SPECIMENS.find((s) => s.slug === "earth"),
    id: 99,
    slug: "ceres",
    name: "Ceres",
    modelConfig: { primaryColor: "#fff", imageUrl: "https://files.test/ceres.png" },
    translations: null,
  };
  const render = (initialSpecimenSlug, specimens) => {
    const store = configureStore({ reducer: { study: studyReducer } });
    const explorer = createElement(WorldRealmExplorer, { locale: getLocale("en"), realm, specimens, initialSpecimenSlug });
    return renderToStaticMarkup(createElement(Provider, { store }, explorer));
  };
  // Both viewers load in the browser only; this is the single-page viewer's placeholder.
  const singlePage = /<section class="viewer-shell" aria-hidden="true">/;
  assert.match(render("ceres", [added]), singlePage);
  assert.match(render(undefined, [added]), singlePage);
  // The ten bundled bodies still open the solar-system view.
  const earth = { ...added, slug: "earth" };
  assert.doesNotMatch(render("earth", [earth]), singlePage);

  const view = (specimen, quizActive = false) => {
    const viewer = createElement(RealmThreeViewer, { specimen, localeCode: "en", autoRotate: false, quizActive });
    return renderToStaticMarkup(viewer);
  };
  const picture = /<img src="https:\/\/files\.test\/ceres\.png"[^>]*class="studio-specimen-img"/;
  assert.match(view(added), picture);
  assert.match(view(added, true), picture);
  // A bundled planet keeps its 3D globe, and an uploaded model wins over the picture.
  assert.doesNotMatch(view(earth), picture);
  assert.doesNotMatch(view({ ...added, modelConfig: { ...added.modelConfig, modelUrl: "https://files.test/c.glb" } }), picture);
});
