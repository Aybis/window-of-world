import assert from "node:assert/strict";
import test from "node:test";
import { seedMode } from "../scripts/seed-mode.ts";

test("seed only fills missing rows unless --overwrite is given", () => {
  assert.equal(seedMode([]), "insert");
  assert.equal(seedMode(["--overwrite"]), "overwrite");
});
