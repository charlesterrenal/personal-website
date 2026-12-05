import { test } from "node:test";
import assert from "node:assert/strict";
import { googleCalendarUrl, toIcs } from "../src/lib/calendar.js";

const e = { uid: "devfest", title: "DevFest, Manila; 2027", date: new Date("2027-01-24"), time: "09:00", end: "17:00", location: "PUP Sta. Mesa", url: "https://charlesterrenal.com/events/devfest/" };

test("google timed", () => {
  const u = googleCalendarUrl(e);
  assert.ok(u.startsWith("https://calendar.google.com/calendar/render?action=TEMPLATE&"));
  assert.ok(u.includes("dates=20270124T090000%2F20270124T170000"));
  assert.ok(u.includes("ctz=Asia%2FManila"));
  assert.ok(u.includes("text=DevFest%2C+Manila%3B+2027"));
});
test("google start only: end = start + 1h", () =>
  assert.ok(googleCalendarUrl({ ...e, end: undefined }).includes("dates=20270124T090000%2F20270124T100000")));
test("google all-day", () => assert.ok(googleCalendarUrl({ ...e, time: undefined, end: undefined }).includes("dates=20270124%2F20270125")));
test("google details optional", () => {
  assert.ok(!googleCalendarUrl(e).includes("details="));
  assert.ok(googleCalendarUrl({ ...e, details: "https://x.test/" }).includes("details=https%3A%2F%2Fx.test%2F"));
});
test("ics timed", () => {
  const s = toIcs(e, new Date("2026-12-01T00:00:00Z"));
  assert.ok(s.includes("DTSTART:20270124T010000Z\r\n"));
  assert.ok(s.includes("DTEND:20270124T090000Z\r\n"));
  assert.ok(s.includes("SUMMARY:DevFest\\, Manila\\; 2027\r\n"));
  assert.ok(s.includes("DTSTAMP:20261201T000000Z\r\n"));
  assert.ok(s.includes("UID:devfest@charlesterrenal.com\r\n"));
  assert.ok(s.includes("PRODID:-//charlesterrenal.com//events//EN\r\n"));
  assert.ok(s.includes("URL:https://charlesterrenal.com/events/devfest/\r\n"));
  assert.ok(s.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n"));
  assert.ok(s.endsWith("END:VEVENT\r\nEND:VCALENDAR\r\n"));
});
test("ics all-day", () => {
  const s = toIcs({ ...e, time: undefined, end: undefined }, new Date());
  assert.ok(s.includes("DTSTART;VALUE=DATE:20270124\r\n"));
  assert.ok(s.includes("DTEND;VALUE=DATE:20270125\r\n"));
});
test("ics escapes backslash first, newlines, and folds long lines", () => {
  const s = toIcs({ ...e, title: "A".repeat(100) + "\nB\\C" }, new Date());
  assert.ok(s.split("\r\n").every((l) => Buffer.byteLength(l) <= 75));
  assert.ok(s.replace(/\r\n /g, "").includes("\\nB\\\\C\r\n"));
});
test("ics escapes a lone carriage return", () => {
  const s = toIcs({ ...e, title: "A\rB" }, new Date());
  assert.ok(s.includes("SUMMARY:A\\nB\r\n"));
});
test("ics folding never splits multi-byte characters", () => {
  const s = toIcs({ ...e, title: "é".repeat(100) }, new Date());
  const lines = s.split("\r\n");
  assert.ok(lines.every((l) => Buffer.byteLength(l) <= 75));
  assert.equal(s.replace(/\r\n /g, "").includes("SUMMARY:" + "é".repeat(100) + "\r\n"), true);
});
