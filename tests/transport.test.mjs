import assert from "node:assert/strict";
import test from "node:test";
import { Box3, Vector3 } from "three";
import { transportModel } from "../app/lib/three/transport.ts";
import { getRealmsOverview, getRealmWithSpecimens } from "../db/queries.ts";
import { buildLessons } from "../db/lessons/index.ts";
import { indonesianSpecimen } from "../app/i18n/specimens.ts";
import { localizeSubGroup, localizeRealm } from "../app/i18n/worlds.ts";

const { realm, specimens } = await getRealmWithSpecimens("transportation");

test("the transportation volume links to all four chapters in both languages", async () => {
  const { realms } = await getRealmsOverview();
  const preview = realms.find(r => r.slug === realm.slug);
  assert.equal(preview.routePath, "/world/transportation");
  assert.equal(localizeRealm(preview, "id").title, "Transportasi");
  assert.deepEqual(preview.specimenPreviews.map(s => s.slug), specimens.map(s => s.slug));
  const chapters = [...new Set(specimens.map(s => s.subGroup))];
  assert.deepEqual(chapters, ["Land Transport", "Sea Transport", "Air Transport", "Airspace"]);
  for (const chapter of chapters) {
    assert.notEqual(localizeSubGroup(chapter, "id"), chapter);
    assert.equal(specimens.filter(s => s.subGroup === chapter).length, 3);
  }
});

test("each transport page has a model, four distinct markers and a bilingual lesson", () => {
  const lessons = buildLessons().filter(l => l.realmSlug === realm.slug);
  assert.equal(lessons.length, specimens.length);
  for (const page of specimens) {
    const { slug } = page;
    const localized = indonesianSpecimen(page);
    assert.notEqual(page.name, localized.name, slug);
    const { data } = lessons.find(l => l.slug === slug);
    assert.equal(data.student.en, page.description, slug);
    assert.equal(data.student.id, localized.description, slug);
    for (const lang of ["en", "id"]) {
      const [quiz] = data.quiz;
      assert.ok(quiz.question[lang] && quiz.options[quiz.answer][lang], slug);
      assert.equal(new Set(quiz.options.map(o => o[lang])).size, 3, slug);
      assert.ok(data.activity[lang] && data.discussion[lang] && data.explorer[lang], slug);
    }
    const model = transportModel(slug);
    const bounds = new Box3().setFromObject(model, true);
    assert.ok(bounds.getSize(new Vector3()).toArray().every(v => v > .1 && v < 4), slug);
    assert.equal(new Set(page.hotspots.map(h => h.id)).size, 4, slug);
    for (const marker of page.hotspots) {
      const point = model.localToWorld(new Vector3(...marker.position));
      assert.ok(bounds.distanceToPoint(point) < .05, slug + " " + marker.id);
    }
  }
});
