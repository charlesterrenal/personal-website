import { test } from "node:test";
import assert from "node:assert/strict";
import { eventEnd, splitEvents, latelyFeed } from "../src/lib/events.js";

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

const post = (id, date) => ({ id, data: { date: new Date(date), description: `d-${id}` } });
const evt = (id, date, role = "Speaker", body = "") => ({ id, body, data: { date: new Date(date), role } });
const now = new Date("2027-01-01T00:00:00Z");

test("feed: next event first, then newest posts and past events, max 3", () => {
  const f = latelyFeed([post("p1", "2026-11-28"), post("p0", "2026-01-01")], [evt("up", "2027-01-24"), evt("old", "2026-10-12"), evt("up2", "2027-03-01")], now);
  assert.deepEqual(f.map((r) => [r.kind, r.entry.id]), [["Next event", "up"], ["Post", "p1"], ["Event", "old"]]);
});
test("feed: only one upcoming event is shown (the soonest)", () =>
  assert.equal(latelyFeed([], [evt("a", "2027-02-01"), evt("b", "2027-01-10")], now).filter((r) => r.kind === "Next event").length, 1));
test("feed: no upcoming, just past items newest first", () =>
  assert.deepEqual(latelyFeed([post("p", "2026-05-01")], [evt("e", "2026-06-01")], now).map((r) => r.kind), ["Event", "Post"]));
test("feed: hrefs and lines", () => {
  const [p] = latelyFeed([post("x", "2026-01-01")], [], now);
  assert.equal(p.href, "/blog/x/"); assert.equal(p.line, "d-x");
  const [e] = latelyFeed([], [evt("y", "2026-01-01", "Volunteer")], now);
  assert.equal(e.href, "/events/"); assert.equal(e.line, "Volunteer");
  const [r] = latelyFeed([], [evt("z", "2026-01-01", "Speaker", "Recap text")], now);
  assert.equal(r.href, "/events/z/");
});
test("feed: empty in, empty out", () => assert.deepEqual(latelyFeed([], [], now), []));
