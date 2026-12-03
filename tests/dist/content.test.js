import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { page, count } from "./helpers.js";

test("talks route is gone", () => assert.equal(existsSync("dist/talks/index.html"), false));
test("no page links to /talks/", () => {
  for (const p of ["/", "/blog/", "/events/"]) assert.equal(page(p).includes('href="/talks/'), false);
});

for (const p of ["/", "/blog/", "/events/"]) {
  test(`${p}: one main, skip link first`, () => { const h = page(p);
    assert.equal(count(h, /<main id="main-content"/g), 1);
    assert.ok(h.indexOf('href="#main-content"') < h.indexOf("<nav")); });
}
test("no theme script, dark-only html", () => { const h = page("/blog/");
  assert.equal(h.includes("theme.js"), false); assert.match(h, /<meta name="color-scheme" content="dark"/); });
test("brand favicon and share image", () => { const h = page("/");
  assert.match(h, /rel="icon"[^>]*href="\/favicon\.svg"/); assert.match(h, /og:image" content="[^"]*\/images\/og-image\.png"/); });
test("blog nav link is current on /blog/", () => assert.match(page("/blog/"), /href="\/blog\/"[^>]*aria-current="page"/));
