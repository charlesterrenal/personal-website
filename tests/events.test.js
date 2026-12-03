import { test } from "node:test";
import assert from "node:assert/strict";
import { eventEnd, splitEvents, latelyEvent } from "../src/lib/events.js";

const ev = (date, time, end, title) => ({ title, data: { date: new Date(date), time, end } });

test("same Manila day, no time: upcoming until 23:59 +08:00", () => {
  const e = ev("2027-01-24");
  assert.equal(splitEvents([e], new Date("2027-01-24T15:58:00Z")).upcoming.length, 1); // 23:58 Manila
  assert.equal(splitEvents([e], new Date("2027-01-24T16:00:00Z")).upcoming.length, 0); // 00:00 next day
});

test("timed event ends at its end time", () => {
  const e = ev("2027-01-24", "09:00", "17:00");
  assert.equal(splitEvents([e], new Date("2027-01-24T08:59:00Z")).upcoming.length, 1); // 16:59 Manila
  assert.equal(splitEvents([e], new Date("2027-01-24T09:01:00Z")).past.length, 1);
});

test("start time only lasts one hour", () =>
  assert.equal(eventEnd(ev("2027-01-24", "09:00").data).toISOString(), "2027-01-24T02:00:00.000Z"));

test("ordering: upcoming soonest first, past newest first; input not mutated", () => {
  const now = new Date("2027-03-01T00:00:00Z");
  const entries = [
    ev("2027-05-01", undefined, undefined, "far"),
    ev("2027-01-01", undefined, undefined, "oldest"),
    ev("2027-04-01", undefined, undefined, "near"),
    ev("2027-02-01", undefined, undefined, "recent"),
  ];
  const { upcoming, past } = splitEvents(entries, now);
  assert.deepEqual(upcoming.map((e) => e.title), ["near", "far"]);
  assert.deepEqual(past.map((e) => e.title), ["recent", "oldest"]);
  assert.deepEqual(entries.map((e) => e.title), ["far", "oldest", "near", "recent"]);
});

test("lately: next event, else latest past, else null", () => {
  const now = new Date("2027-03-01T00:00:00Z");
  const past = ev("2027-01-01", undefined, undefined, "past");
  const older = ev("2026-12-01", undefined, undefined, "older");
  const future = ev("2027-05-01", undefined, undefined, "future");
  assert.equal(latelyEvent([], now), null);
  assert.deepEqual(latelyEvent([past, future], now), { label: "Next event", entry: future });
  assert.deepEqual(latelyEvent([older, past], now), { label: "Latest event", entry: past });
});
