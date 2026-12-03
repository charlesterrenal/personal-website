import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const src = readFileSync(new URL("../src/scripts/prepaint.js", import.meta.url), "utf8");

function run({ pathname = "/", hash = "", reduce = false, store = {}, now = 1e6, blocked = false, nav = "navigate" } = {}) {
  const classes = new Set();
  const m = new Map(Object.entries(store));
  const ctx = {
    document: { documentElement: { classList: { add: (c) => classes.add(c) } } },
    matchMedia: () => ({ matches: reduce }),
    location: { pathname, hash },
    Date: { now: () => now },
    performance: { getEntriesByType: () => [{ type: nav }] },
  };
  // Blocked storage: reading window.sessionStorage itself throws a SecurityError.
  Object.defineProperty(ctx, "sessionStorage", { get: () => {
    if (blocked) throw new Error("SecurityError");
    return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  } });
  vm.runInNewContext(src, ctx);
  return { classes, store: Object.fromEntries(m) };
}

test("first load of / plays the intro and marks the session", () => {
  const r = run({}); assert.deepEqual([...r.classes], ["intro-run"]); assert.equal(r.store.seen, "1"); });
test("second load: no intro", () => assert.equal(run({ store: { seen: "1" } }).classes.size, 0));
test("first load on another page: no intro, still marks seen", () => {
  const r = run({ pathname: "/blog/" }); assert.equal(r.classes.size, 0); assert.equal(r.store.seen, "1"); });
test("first load of /#contact: no intro", () => assert.equal(run({ hash: "#contact" }).classes.size, 0));
test("fresh note: covered arrival, note consumed, no intro", () => {
  const r = run({ store: { pt: String(1e6 - 1000) } });
  assert.deepEqual([...r.classes], ["pt-in"]); assert.equal(r.store.pt, undefined); assert.equal(r.store.seen, "1"); });
for (const nav of ["reload", "back_forward"])
  test(`fresh note on ${nav}: no cover, note consumed`, () => {
    const r = run({ nav, store: { pt: String(1e6 - 1000), seen: "1" } }); assert.equal(r.classes.size, 0); assert.equal(r.store.pt, undefined); });
test("stale note (>5s): ignored and consumed", () => {
  const r = run({ store: { pt: String(1e6 - 5001), seen: "1" } }); assert.equal(r.classes.size, 0); assert.equal(r.store.pt, undefined); });
test("reduced motion: nothing, even with a note", () =>
  assert.equal(run({ reduce: true, store: { pt: String(1e6) } }).classes.size, 0));
test("sessionStorage throws (blocked storage): no class, no error", () => {
  let r; assert.doesNotThrow(() => { r = run({ blocked: true }); }); assert.equal(r.classes.size, 0);
});
