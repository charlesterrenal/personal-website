import { test } from "node:test";
import assert from "node:assert/strict";
import { PAD, loops, toReal, toTrack, isClone, startsPaused, nearestCopy, isMoveKey, timeLeft, unclonedAt } from "../src/scripts/carousel.js";

test("isMoveKey: only keys that scroll the track count as a user move", () => {
  for (const k of ["ArrowLeft", "ArrowRight", "PageUp", "PageDown", "Home", "End"]) assert.equal(isMoveKey(k), true, k);
  for (const k of ["Tab", "Shift", "Enter", " ", "Escape", "a"]) assert.equal(isMoveKey(k), false, k);
});
test("timeLeft: a frozen hold keeps the time it had left, never below 0", () => {
  assert.equal(timeLeft(5000, 1000, 4000), 2000);
  assert.equal(timeLeft(2000, 0, 500), 1500);
  assert.equal(timeLeft(1000, 0, 3000), 0);
});

test("nearestCopy: the copy of a real slide closest to the current track index, always on the track", () => {
  assert.equal(nearestCopy(0, 8, 5), 7); // from the last copy: stays in range (track 0..8)
  assert.equal(nearestCopy(1, 6, 5), 8); // last real slide -> next glides forward onto a copy
  assert.equal(nearestCopy(4, 2, 5), 1); // first real slide -> previous glides back onto a copy
  assert.equal(nearestCopy(-1, 2, 5), 1); // wraps negative input
  assert.equal(nearestCopy(2, 4, 5), 4);
});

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
test("unclonedAt: a run of quick one-step moves never lands on the outermost copy (its far side would be blank)", () => {
  for (const count of [3, 5]) {
    const last = count + 2 * PAD - 1;
    for (let at = 0; at <= last; at++) for (const dir of [-1, 1]) {
      let pos = at;
      for (let n = 0; n < 12; n++) { // twelve clicks, each before the previous glide settles
        const from = unclonedAt(pos, count);
        assert.equal(isClone(from, count), false, `count ${count}: moves start from a real slide`);
        assert.equal(toReal(from, count), toReal(pos, count), "same slide on screen");
        pos = nearestCopy(toReal(from, count) + dir, from, count);
        assert.ok(pos > 0 && pos < last, `count ${count}, start ${at}, dir ${dir}: landed on edge ${pos}`);
      }
    }
  }
});
