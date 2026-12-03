import { test } from "node:test";
import assert from "node:assert/strict";
import { formatDate, formatBigDate, formatWeekday, formatTimeRange } from "../src/lib/dates.js";

const d = new Date("2027-01-24"); // a Sunday
test("formatDate", () => assert.equal(formatDate(new Date("2026-11-28")), "Nov 28, 2026"));
test("formatBigDate", () => assert.equal(formatBigDate(d), "JAN 24, 2027"));
test("formatWeekday", () => assert.equal(formatWeekday(d), "Sunday"));
test("time range", () => assert.equal(formatTimeRange("09:00", "17:00"), "9:00 AM – 5:00 PM"));
test("start only", () => assert.equal(formatTimeRange("13:30"), "1:30 PM"));
test("no time", () => assert.equal(formatTimeRange(), null));
