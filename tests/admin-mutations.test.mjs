import { test } from "node:test";
import assert from "node:assert/strict";
import { saveRealmRow, saveSpecimenRow, deleteSpecimenRow, moveSpecimenRow } from "../app/admin/lib/mutations.ts";

// Records every query; `answer` decides what the database says.
function fake(answer = () => ({ data: [{ id: 1 }], error: null })) {
  const calls = [];
  const from = (table) => {
    const call = { table, op: "select", filters: {} };
    const query = {
      select: () => query,
      order: () => query,
      insert: (row) => (Object.assign(call, { op: "insert", row }), query),
      update: (row) => (Object.assign(call, { op: "update", row }), query),
      delete: () => ((call.op = "delete"), query),
      eq: (column, value) => ((call.filters[column] = value), query),
      then: (resolve, reject) => {
        calls.push(call);
        return Promise.resolve(answer(call)).then(resolve, reject);
      },
    };
    return query;
  };
  return { from, calls };
}

const form = (value) => {
  const data = new FormData();
  data.set("payload", typeof value === "string" ? value : JSON.stringify(value));
  return data;
};

const specimen = {
  realmSlug: "plants",
  slug: "oak",
  name: "Oak",
  scientificName: "Quercus",
  subtitle: "A tree",
  systemCategory: "Trees",
  description: "Tall.",
  accentColor: "#123456",
  archetype: "tree",
  modelConfig: { primaryColor: "#123456", imageUrl: "/oak.jpg" },
  facts: [],
  hotspots: [],
  traits: [],
  sortOrder: 2,
};

const realm = {
  slug: "plants",
  title: "Plants",
  subtitle: "Green",
  description: "All plants.",
  groupName: "Nature",
  iconName: "leaf",
  accentColor: "#123456",
  bgTint: "#ffffff",
  routePath: "/world/plants",
  renderMode: "glb",
};

const none = () => ({ data: [], error: null });

test("a specimen without id is inserted with snake_case columns", async () => {
  const db = fake();
  assert.deepEqual(await saveSpecimenRow(db, form(specimen)), { message: "Tersimpan" });
  const [call] = db.calls;
  assert.equal(call.table, "specimens");
  assert.equal(call.op, "insert");
  assert.equal(call.row.realm_slug, "plants");
  assert.equal(call.row.scientific_name, "Quercus");
  assert.equal(call.row.sub_group, "Featured");
  assert.equal(call.row.model_config.imageUrl, "/oak.jpg");
  assert.equal(call.row.sort_order, 2);
  assert.equal("id" in call.row, false);
  assert.equal("realmSlug" in call.row, false);
});

test("a specimen with id updates that row only", async () => {
  const db = fake();
  assert.deepEqual(await saveSpecimenRow(db, form({ ...specimen, id: 7 })), { message: "Tersimpan" });
  assert.equal(db.calls.length, 1);
  assert.equal(db.calls[0].op, "update");
  assert.deepEqual(db.calls[0].filters, { id: 7 });
});

test("a realm is inserted without id and updated with one", async () => {
  const created = fake();
  await saveRealmRow(created, form(realm));
  assert.equal(created.calls[0].op, "insert");
  assert.equal(created.calls[0].table, "realms");
  assert.equal(created.calls[0].row.group_name, "Nature");
  assert.equal(created.calls[0].row.route_path, "/world/plants");
  assert.equal("created_at" in created.calls[0].row, false);

  const updated = fake();
  await saveRealmRow(updated, form({ ...realm, id: 3 }));
  assert.equal(updated.calls[0].op, "update");
  assert.deepEqual(updated.calls[0].filters, { id: 3 });
});

test("a bad id is refused instead of creating a second row", async () => {
  for (const id of ["abc", -1, 1.5, 0]) {
    const db = fake();
    const state = await saveSpecimenRow(db, form({ ...specimen, id }));
    assert.equal(state.message, "Data formulir tidak valid", String(id));
    assert.equal(db.calls.length, 0);
  }
});

test("a broken or missing payload writes nothing", async () => {
  for (const data of [form("{nope"), new FormData(), form("null")]) {
    const db = fake();
    assert.deepEqual(await saveSpecimenRow(db, data), { message: "Data formulir tidak valid" });
    assert.equal(db.calls.length, 0);
  }
});

test("validation errors write nothing", async () => {
  const db = fake();
  const state = await saveSpecimenRow(db, form({ ...specimen, name: "" }));
  assert.equal(state.errors.name, "Wajib diisi");
  assert.equal(db.calls.length, 0);
});

test("an update or delete that touches no row is an error", async () => {
  for (const state of [
    await saveSpecimenRow(fake(none), form({ ...specimen, id: 7 })),
    await saveRealmRow(fake(none), form({ ...realm, id: 3 })),
    await deleteSpecimenRow(fake(none), 7),
  ]) {
    assert.match(state.message, /Tidak ada data yang berubah/);
  }
});

test("a duplicate slug is reported on the slug field", async () => {
  const db = fake(() => ({ data: null, error: { code: "23505", message: "duplicate key" } }));
  const state = await saveSpecimenRow(db, form(specimen));
  assert.equal(state.errors.slug, "Slug sudah dipakai");
});

test("other database errors are returned verbatim", async () => {
  const db = fake(() => ({ data: null, error: { code: "42501", message: "new row violates row-level security" } }));
  assert.deepEqual(await saveSpecimenRow(db, form(specimen)), { message: "new row violates row-level security" });
  assert.deepEqual(await deleteSpecimenRow(db, 7), { message: "new row violates row-level security" });
});

test("delete removes one specimen", async () => {
  const db = fake();
  assert.deepEqual(await deleteSpecimenRow(db, 7), { message: "Terhapus" });
  assert.equal(db.calls[0].op, "delete");
  assert.deepEqual(db.calls[0].filters, { id: 7 });
});

// Three specimens that all have the default sort_order, listed by id.
const rows = [
  { id: 1, realm_slug: "plants", sort_order: 0 },
  { id: 2, realm_slug: "plants", sort_order: 0 },
  { id: 3, realm_slug: "plants", sort_order: 0 },
];
const list = (call) => {
  if (call.op !== "select") return { data: [{ id: call.filters.id }], error: null };
  return { data: "id" in call.filters ? rows.filter((r) => r.id === call.filters.id) : rows, error: null };
};
const writes = (db) => db.calls.filter((c) => c.op === "update").map((c) => [c.filters.id, c.row.sort_order]);

test("move renumbers the realm, so equal sort orders still swap", async () => {
  const up = fake(list);
  assert.deepEqual(await moveSpecimenRow(up, 3, -1), { message: "Urutan disimpan" });
  assert.deepEqual(writes(up), [[3, 1], [2, 2]]);
  assert.deepEqual(up.calls[1].filters, { realm_slug: "plants" });

  const down = fake(list);
  await moveSpecimenRow(down, 1, 1);
  assert.deepEqual(writes(down), [[1, 1], [3, 2]]);
});

test("moving past either end writes nothing", async () => {
  for (const [id, direction] of [[1, -1], [3, 1]]) {
    const db = fake(list);
    assert.deepEqual(await moveSpecimenRow(db, id, direction), {});
    assert.deepEqual(writes(db), []);
  }
});

test("move reports a refused write, a missing row and bad arguments", async () => {
  const refused = fake((call) => (call.op === "update" ? none() : list(call)));
  assert.match((await moveSpecimenRow(refused, 3, -1)).message, /Tidak ada data yang berubah/);
  assert.equal(writes(refused).length, 1, "stops at the first failure");

  assert.match((await moveSpecimenRow(fake(list), 99, 1)).message, /tidak ditemukan/);

  for (const [id, direction] of [[1, 0], [1, 5], ["1", 1]]) {
    const db = fake(list);
    assert.equal((await moveSpecimenRow(db, id, direction)).message, "Data formulir tidak valid");
    assert.equal(db.calls.length, 0);
  }
});
