import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { createServer } from "node:http";
import test from "node:test";

const denied = { code: "42501", message: "new row violates row-level security policy" };

/** A stand-in for Supabase: `open` names the writes that a leftover policy lets through. */
async function run({ open = [], rows = ["fruits"], ownRow = false, noGrant = [], unreadable = [] } = {}) {
  const writes = [];
  const server = createServer((req, res) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      const url = new URL(req.url, "http://stub");
      const slug = url.searchParams.get("slug")?.replace(/^eq\./, "");
      const present = ownRow ? [...rows, "__rls_check__"] : rows;
      const hit = present.filter((s) => !slug || s === slug).map((s) => ({ slug: s, title: `Title ${s}` }));
      const reply = (status, data) => {
        res.writeHead(status, { "content-type": "application/json" });
        res.end(data === undefined ? "" : JSON.stringify(data));
      };
      if (url.pathname.startsWith("/storage/")) {
        return reply(400, { statusCode: "403", error: "Unauthorized", message: denied.message });
      }
      const table = url.pathname.split("/").pop();
      const noPrivilege = { code: "42501", message: `permission denied for table ${table}` };
      if (req.method === "GET") return unreadable.includes(table) ? reply(401, noPrivilege) : reply(200, hit);
      writes.push({ method: req.method, slug, body: body && JSON.parse(body) });
      if (req.method === "POST") {
        if (noGrant.includes("insert")) return reply(401, noPrivilege);
        if (!open.includes("insert")) return reply(401, denied);
        ownRow = true;
        return reply(201);
      }
      const kind = req.method === "PATCH" ? "update" : "delete";
      if (noGrant.includes(kind)) return reply(401, noPrivilege);
      // RLS answers a blocked update or delete with success and no rows.
      return reply(200, open.includes(kind) ? hit : []);
    });
  });
  await new Promise((ready) => server.listen(0, "127.0.0.1", ready));
  const env = {
    ...process.env,
    NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${server.address().port}`,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "stub",
  };
  const result = await new Promise((done) => {
    execFile("node", ["scripts/check-rls.mjs"], { env }, (error, stdout, stderr) =>
      done({ code: error?.code ?? 0, output: stdout + stderr, writes }),
    );
  });
  server.close();
  return result;
}

test("passes when every anonymous write is refused", async () => {
  const { code, output } = await run();
  assert.equal(code, 0, output);
  assert.match(output, /AMAN/);
  assert.match(output, /delete tidak diuji/);
});

test("reports a delete test when its own row already exists", async () => {
  const { code, output } = await run({ ownRow: true });
  assert.equal(code, 0, output);
  assert.doesNotMatch(output, /tidak diuji/);
});

test("fails on a leftover update policy without changing the row", async () => {
  const { code, output, writes } = await run({ open: ["update"] });
  assert.equal(code, 1, output);
  assert.match(output, /TEMBUS.*update/);
  const update = writes.find((w) => w.method === "PATCH");
  assert.deepEqual([update.slug, update.body], ["fruits", { title: "Title fruits" }]);
});

test("fails on a leftover delete policy and only ever targets its own row", async () => {
  const { code, output, writes } = await run({ open: ["insert", "delete"] });
  assert.equal(code, 1, output);
  assert.match(output, /TEMBUS.*delete/);
  assert.deepEqual(writes.filter((w) => w.method === "DELETE").map((w) => w.slug), ["__rls_check__"]);
});

test("is not satisfied when there is no row to try an update on", async () => {
  const { code, output } = await run({ rows: [] });
  assert.equal(code, 1, output);
  assert.match(output, /TIDAK PASTI.*update/);
});

test("does not count a missing table grant as proof of RLS", async () => {
  const { code, output } = await run({ noGrant: ["insert", "update"] });
  assert.equal(code, 0, output);
  assert.match(output, /insert, update pada realms ditolak oleh hak akses tabel, bukan RLS/);
  assert.match(output, /AMAN: tanpa login, upload ke bucket media ditolak oleh RLS/);
});

test("fails when a visitor cannot read the catalog", async () => {
  for (const table of ["realms", "specimens"]) {
    const { code, output } = await run({ unreadable: [table] });
    assert.equal(code, 1, output);
    assert.match(output, new RegExp(`GAGAL BACA.*${table}`));
    assert.doesNotMatch(output, /AMAN/);
  }
});
