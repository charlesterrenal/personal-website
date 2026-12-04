import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";

test("normal build has no talks route", () => assert.equal(existsSync("dist/talks/index.html"), false));
test("blog index still builds", () => assert.equal(existsSync("dist/blog/index.html"), true));
test("events empty state, no Upcoming or Past", () => { const h = readFileSync("dist/events/index.html", "utf8");
  assert.match(h, /No events yet\./); assert.match(h, /href="\/#contact"/);
  assert.equal(h.includes(">Upcoming<"), false); assert.equal(h.includes(">Past<"), false); });
test("home: no lately section when blog and events are empty", () => assert.equal(readFileSync("dist/index.html", "utf8").includes('id="lately"'), false));
test("blog empty state", () => assert.match(readFileSync("dist/blog/index.html", "utf8"), /No posts yet\./));
test("rss exists, no .ics files", () => { assert.equal(existsSync("dist/rss.xml"), true);
  assert.equal(existsSync("dist/events") && readdirSync("dist/events", { recursive: true }).some((f) => f.endsWith(".ics")), false); });
test("404 and privacy built", () => { assert.equal(existsSync("dist/404.html"), true); assert.equal(existsSync("dist/privacy/index.html"), true); });
test("no arrows or svg in link text on the empty build", () => { for (const p of ["blog", "events"]) {
  for (const a of readFileSync(`dist/${p}/index.html`, "utf8").matchAll(/<a\s[^>]*href=[^>]*>([\s\S]*?)<\/a>/g)) { assert.doesNotMatch(a[1], /[→↗←↑]/, a[0].slice(0, 120)); assert.doesNotMatch(a[1], /<svg/, a[0].slice(0, 120)); } } });
