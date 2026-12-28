import assert from "node:assert/strict";
import { test } from "node:test";
import { newRealmPayload } from "../app/admin/lib/form.ts";
import { parseRealm } from "../app/admin/lib/validate.ts";

const input = {
  title: "  Serangga & Kumbang! ",
  subtitle: "Makhluk kecil",
  description: "Kenali serangga.",
  groupName: "Land & Wildlife",
  accentColor: "#336699",
};

test("a new category gets its address and defaults from the title", () => {
  const parsed = parseRealm(newRealmPayload(input, 13));
  assert.equal(parsed.ok, true);
  assert.equal(parsed.value.slug, "serangga-kumbang");
  assert.equal(parsed.value.routePath, "/world/serangga-kumbang");
  assert.equal(parsed.value.sortOrder, 13);
  assert.match(parsed.value.bgTint, /^#[0-9a-f]{6}$/);
});

test("a blank title is refused", () => {
  const parsed = parseRealm(newRealmPayload({ ...input, title: " " }, 0));
  assert.equal(parsed.ok, false);
  assert.ok(parsed.errors.title);
});

test('"new" is kept for the create page', () => {
  const parsed = parseRealm(newRealmPayload({ ...input, title: "New" }, 0));
  assert.equal(parsed.ok, false);
  assert.ok(parsed.errors.slug);
});
