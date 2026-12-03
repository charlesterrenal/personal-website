import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

test("normal build has no talks route", () => assert.equal(existsSync("dist/talks/index.html"), false));
test("blog index still builds", () => assert.equal(existsSync("dist/blog/index.html"), true));
test("events empty state, no Upcoming or Past", () => { const h = readFileSync("dist/events/index.html", "utf8");
  assert.match(h, /No events yet\./); assert.match(h, /href="\/#contact"/);
  assert.equal(h.includes(">Upcoming<"), false); assert.equal(h.includes(">Past<"), false); });
test("home: no lately section when blog and events are empty", () => assert.equal(readFileSync("dist/index.html", "utf8").includes('id="lately"'), false));
