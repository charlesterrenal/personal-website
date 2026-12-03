import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { page } from "./helpers.js";

test("talks route is gone", () => assert.equal(existsSync("dist/talks/index.html"), false));
test("no page links to /talks/", () => {
  for (const p of ["/", "/blog/", "/events/"]) assert.equal(page(p).includes('href="/talks/'), false);
});
