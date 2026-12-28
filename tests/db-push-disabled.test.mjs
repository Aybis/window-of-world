import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import test from "node:test";

test("db:push refuses to run and points to db/sql", () => {
  const { scripts } = JSON.parse(readFileSync("package.json", "utf8"));
  // Guard first, so a failing test never starts a real push.
  assert.doesNotMatch(scripts["db:push"], /drizzle-kit/);
  assert.throws(
    () => execSync(scripts["db:push"], { stdio: "pipe" }),
    (error) => error.status === 1 && /dinonaktifkan[\s\S]*db\/sql/.test(String(error.stderr)),
  );
});
