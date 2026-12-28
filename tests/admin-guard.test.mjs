import { test } from "node:test";
import assert from "node:assert/strict";
import { requireAdmin, asAdmin, markActionRequest, shouldRedirect } from "../app/admin/lib/guard.ts";

// getUser() plus the one query on admins.
const client = ({ user = null, userError = null, admins = [], adminError = null } = {}) => ({
  auth: { getUser: async () => ({ data: { user }, error: userError }) },
  from(table) {
    assert.equal(table, "admins");
    let id;
    const query = {
      select: () => query,
      eq(column, value) {
        assert.equal(column, "user_id");
        id = value;
        return query;
      },
      maybeSingle: async () => ({
        data: admins.includes(id) ? { user_id: id } : null,
        error: adminError,
      }),
    };
    return query;
  },
});

test("no user is not an admin", async () => {
  assert.equal(await requireAdmin(client({ admins: ["u1"] })), null);
});

test("an auth error is not an admin, even with a user object", async () => {
  const fake = client({ user: { id: "u1" }, userError: { message: "expired" }, admins: ["u1"] });
  assert.equal(await requireAdmin(fake), null);
});

test("a user who is not in admins is not an admin", async () => {
  assert.equal(await requireAdmin(client({ user: { id: "u2" }, admins: ["u1"] })), null);
});

test("a failed admins query is not an admin", async () => {
  const fake = client({ user: { id: "u1" }, admins: ["u1"], adminError: { message: "no table" } });
  assert.equal(await requireAdmin(fake), null);
});

test("an admin gets their user id", async () => {
  assert.deepEqual(await requireAdmin(client({ user: { id: "u1" }, admins: ["u1"] })), { userId: "u1" });
});

test("asAdmin does not run the action without an admin", async () => {
  let ran = false;
  const state = await asAdmin(async () => client(), async () => {
    ran = true;
    return {};
  });
  assert.deepEqual(state, { message: "Silakan masuk lagi" });
  assert.equal(ran, false);
});

test("asAdmin runs the action for an admin and reports thrown errors", async () => {
  const admin = async () => client({ user: { id: "u1" }, admins: ["u1"] });
  assert.deepEqual(await asAdmin(admin, async () => ({ message: "ok" })), { message: "ok" });
  const failed = await asAdmin(admin, async () => {
    throw new Error("fetch failed");
  });
  assert.deepEqual(failed, { message: "fetch failed" });
});

test("an anonymous page request is redirected, whatever headers it sends", () => {
  assert.equal(shouldRedirect(null, new Headers()), true);
  assert.equal(shouldRedirect(null, new Headers({ "next-action": "x" })), true);
});

test("the re-render after a server action keeps the form", () => {
  const request = new Headers();
  markActionRequest(request);
  assert.equal(shouldRedirect(null, request), false);
  assert.equal(shouldRedirect(null, new Headers()), true, "other requests are unaffected");
});

test("the admin is never redirected", () => {
  assert.equal(shouldRedirect({ userId: "u1" }, new Headers()), false);
});
