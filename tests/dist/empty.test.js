import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";

test("normal build has no talks route", () => assert.equal(existsSync("dist/talks/index.html"), false));
test("blog index still builds", () => assert.equal(existsSync("dist/blog/index.html"), true));
