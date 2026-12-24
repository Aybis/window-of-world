import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getRealmWithSpecimens } from "../db/queries.ts";
import { indonesianSpecimen } from "../app/i18n/specimens.ts";

// Load next/image with the CommonJS interop used by Next's TSX loader.
const require = createRequire(import.meta.url);
const { AnimalBook } = require("../app/components/AnimalBook.tsx");
const { specimens } = await getRealmWithSpecimens("ground-animals");

function book(slug, id) {
  const animal = specimens.find((s) => s.slug === slug);
  assert.ok(animal, slug);
  const specimen = id ? indonesianSpecimen(animal) : animal;
  return renderToStaticMarkup(createElement(AnimalBook, { specimen, id }));
}

test("the Indonesian book credits the recording and labels both sound buttons", () => {
  const html = book("sumatran-orangutan", true);
  assert.match(html, /<dialog [^>]*aria-label="Orangutan Sumatra"/);
  assert.equal(html.match(/aria-label="Rekaman · Orangutan Sumatra"/g)?.length, 2);
  assert.match(html, /Bunyi bibir Bini/);
  assert.match(html, /Günter Tembrock/);
  assert.match(html, /href="https:\/\/suche\.tierstimmenarchiv\.de\/search\/showdetails.html\?/);
  assert.match(html, /href="https:\/\/creativecommons\.org\/licenses\/by-sa\/3.0\/"/);
});

test("the English book uses the same sound with a translated caption", () => {
  const html = book("sumatran-orangutan", false);
  assert.match(html, /Lip sounds of Bini/);
  assert.doesNotMatch(html, /Bunyi bibir/);
  assert.match(html, /aria-label="Recording · Sumatran orangutan"/);
});

test("books without a recording display a localized notice and no playback controls", () => {
  for (const id of [true, false]) {
    const html = book("lowland-anoa", id);
    assert.match(html, id ? /Belum ada rekaman/ : /No recording yet/);
    assert.doesNotMatch(html, /book-audio|book-credit|aria-pressed=/);
  }
});

test("online recordings credit their own provider in both languages", () => {
  for (const id of [true, false]) {
    const html = book("platypus", id);
    assert.match(html, id ? /Geraman platipus/ : /A platypus growling/);
    assert.match(html, /NRE Tasmania/);
    assert.doesNotMatch(html, /NOAA/);
    assert.equal(html.match(/aria-pressed=/g)?.length, 2);
  }
});

test("the rhino interview opens externally without claiming in-app playback", () => {
  const html = book("javan-rhinoceros", true);
  assert.match(html, /rekaman suara badak jawa/);
  assert.match(html, /href="https:\/\/news\.mongabay\.com\/podcast\//);
  assert.doesNotMatch(html, /aria-pressed=|Belum ada rekaman/);
});
