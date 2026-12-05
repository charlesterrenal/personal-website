import { test } from "node:test";
import assert from "node:assert/strict";
import { PAD, loops, toReal, toTrack, isClone, startsPaused } from "../src/scripts/carousel.js";

test("loops only from 3 slides", () => { assert.equal(loops(2), false); assert.equal(loops(3), true); });
test("track <-> real with 2 clones per side (5 slides: track 0..8)", () => {
  assert.equal(PAD, 2);
  assert.deepEqual([0, 1, 2, 6, 7, 8].map((i) => toReal(i, 5)), [3, 4, 0, 4, 0, 1]);
  assert.equal(toTrack(0), 2); assert.equal(toTrack(4), 6);
  assert.deepEqual([0, 1, 2, 6, 7, 8].map((i) => isClone(i, 5)), [true, true, false, false, true, true]);
});
test("3 slides wrap too (track 0..6)", () => assert.deepEqual([0, 1, 5, 6].map((i) => toReal(i, 3)), [1, 2, 0, 1]));
test("start state: stored pause or reduced motion", () => {
  assert.equal(startsPaused({ stored: null, reduced: false }), false);
  assert.equal(startsPaused({ stored: "1", reduced: false }), true);
  assert.equal(startsPaused({ stored: null, reduced: true }), true);
});
