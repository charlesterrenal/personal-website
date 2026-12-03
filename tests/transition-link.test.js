import { test } from "node:test";
import assert from "node:assert/strict";
import { shouldAnimate, coverScale } from "../src/scripts/transition-link.js";

const here = "https://charlesterrenal.com/blog/";
const L = (href, o = {}) => ({ href: new URL(href, here).href, target: "", download: false, ...o });
const C = (o = {}) => ({ button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, ...o });
test("internal page link animates", () => { assert.equal(shouldAnimate(L("/events/"), C(), here), true);
  assert.equal(shouldAnimate(L("/#contact"), C(), here), true); assert.equal(shouldAnimate(L("/"), C(), here), true); });
test("modifier and middle clicks don't", () => { for (const k of ["metaKey", "ctrlKey", "shiftKey", "altKey"])
  assert.equal(shouldAnimate(L("/events/"), C({ [k]: true }), here), false);
  assert.equal(shouldAnimate(L("/events/"), C({ button: 1 }), here), false); });
test("new tab, download, other origin, mailto, tel don't", () => {
  assert.equal(shouldAnimate(L("/events/", { target: "_blank" }), C(), here), false);
  assert.equal(shouldAnimate(L("/events/", { download: true }), C(), here), false);
  for (const h of ["https://github.com/x", "mailto:a@b.c", "tel:+63"]) assert.equal(shouldAnimate(L(h), C(), here), false); });
test("files (.ics, rss.xml, images) don't", () => {
  for (const h of ["/events/example-upcoming.ics", "/rss.xml", "/images/og-image.png"]) assert.equal(shouldAnimate(L(h), C(), here), false); });
test("same-page hash doesn't", () => { const home = "https://charlesterrenal.com/";
  assert.equal(shouldAnimate(L("/#contact"), C(), home), false); assert.equal(shouldAnimate(L("#main-content"), C(), here), false); });
test("coverScale covers the farthest corner", () => {
  const s = coverScale({ left: 0, top: 0, width: 10, height: 10 }, 1000, 800); // center (5,5)
  assert.ok(s * 10 / 2 >= 995); // half-side reaches x = 1000 (and y = 800)
  assert.ok(coverScale({ left: 495, top: 395, width: 10, height: 10 }, 1000, 800) * 5 >= 500); });
