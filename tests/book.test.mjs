import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { BOOK_CHAPTERS, CHAPTERS } from "../app/book/chapters.ts";
import { getNames, getThings } from "../app/book/content.ts";
import { SCENE_ITEMS, stillOf } from "../app/book/scene-items.ts";
import { wordsFor } from "../app/book/words.ts";
import nextConfig from "../next.config.ts";

const books = Object.fromEntries(
  await Promise.all(["en", "id"].map(async (lang) => [lang, await Promise.all(BOOK_CHAPTERS.map((c) => getThings(c, lang)))])),
);
const served = (url) => existsSync(`public${url}`);

test("every chapter has a cover page, preview pictures and its own colour", () => {
  assert.equal(new Set(CHAPTERS.map((c) => c.tone.main)).size, CHAPTERS.length);
  for (const c of CHAPTERS) for (const slug of c.peek) assert.ok(served(`/book/thumb/${slug}.webp`), `${c.slug}: ${slug}`);
  BOOK_CHAPTERS.forEach((c, i) => assert.ok(books.id[i].some((t) => t.slug === c.cover), c.slug));
});

test("everything on the first page opens a real page, in both languages", async () => {
  for (const item of SCENE_ITEMS) assert.ok(served(stillOf(item)), stillOf(item));
  for (const lang of ["en", "id"]) {
    const names = await getNames(lang);
    for (const { id } of SCENE_ITEMS) if (id !== "atlas") assert.ok(names[id], `${lang} ${id}`);
  }
});

test("each page has a picture, a name and a short opening in both languages", () => {
  for (const lang of ["en", "id"]) for (const things of books[lang]) for (const t of things) {
    assert.ok(served(t.thumb), t.thumb);
    assert.ok(t.name && t.hook, `${lang} ${t.slug}`);
    assert.ok(t.facts.length >= 2 && t.facts.length <= 4, `${t.slug}: ${t.facts.length} facts`);
    for (const e of t.eras ?? []) assert.ok(served(e.thumb) && e.year && e.line, `${t.slug} ${e.year}`);
  }
});

test("look-closer cards stay short enough for a young reader", () => {
  for (const lang of ["en", "id"]) for (const t of books[lang].flat())
    for (const c of t.closer) assert.ok(c.label && c.detail && c.detail.length <= 110, `${lang} ${t.slug}: ${c.detail.length} letters`);
});

test("the two languages hold the same pages in the same order", () => {
  const shape = (lang) => books[lang].map((b) => b.map((t) => [t.slug, t.closer.length, t.eras?.length ?? 0]));
  assert.deepEqual(shape("en"), shape("id"));
  assert.deepEqual(Object.keys(wordsFor("en")), Object.keys(wordsFor("id")));
});

test("addresses from before the storybook lead to a chapter", async () => {
  const slugs = BOOK_CHAPTERS.map((c) => c.slug);
  for (const { source, destination } of (await nextConfig.redirects()).filter((r) => r.source !== "/")) {
    assert.ok(slugs.includes(destination.split("/")[3]), `${source} -> ${destination}`);
    assert.ok(destination !== source, `${source} loops`);
  }
});
