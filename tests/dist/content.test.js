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

test("/blog/: one h1, text BLOG", () => { const h = page("/blog/");
  assert.equal(count(h, /<h1/g), 1); assert.match(h, /<h1[^>]*>\s*Blog\s*<\/h1>/i); });
test("blog rows: exactly one link each", () => { const h = page("/blog/");
  const rows = h.split("data-row").slice(1); assert.ok(rows.length > 0);
  for (const r of rows) assert.equal(count(r.split("</li>")[0], /<a[\s>]/g), 1); });
test("blog post: one h1, back link, cover alt", () => { const h = page("/blog/example-post/");
  assert.equal(count(h, /<h1/g), 1);
  assert.match(h, /<a[^>]*href="\/blog\/"[^>]*>[\s\S]*?← All posts/);
  for (const img of h.match(/<img[^>]*>/g) || []) if (img.includes("cover")) assert.match(img, /alt="[^"]+"/); });
