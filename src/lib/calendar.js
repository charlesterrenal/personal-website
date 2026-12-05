import { eventStart, eventEnd } from "./events.js";

const pad = (d) => d.toISOString().replace(/[-:]/g, "").slice(0, 15); // YYYYMMDDTHHMMSS
const day = (d) => pad(d).slice(0, 8);
const nextDay = (d) => new Date(d.getTime() + 86400_000);
const manilaWall = (d) => new Date(d.getTime() + 8 * 3600_000); // read with UTC fields => TZ independent

export const googleCalendarUrl = ({ title, date, time, end, location, details }) => {
  const dates = time
    ? `${pad(manilaWall(eventStart({ date, time })))}/${pad(manilaWall(eventEnd({ date, time, end })))}`
    : `${day(date)}/${day(nextDay(date))}`;
  const p = new URLSearchParams({ action: "TEMPLATE", text: title, dates, ctz: "Asia/Manila", location });
  if (details) p.set("details", details);
  return `https://calendar.google.com/calendar/render?${p}`;
};

const esc = (s) => s.replace(/[\\;,]/g, "\\$&").replace(/\r\n|\r|\n/g, "\\n");

// fold at 75 octets; continuation lines carry a leading space that counts toward 75
const fold = (line) => {
  const out = [];
  let cur = "";
  let bytes = 0;
  for (const ch of line) {
    const n = Buffer.byteLength(ch);
    if (bytes + n > 75) {
      out.push(cur);
      cur = " ";
      bytes = 1;
    }
    cur += ch;
    bytes += n;
  }
  out.push(cur);
  return out;
};

export const toIcs = ({ uid, title, date, time, end, location, url }, stamp) => {
  const utc = (d) => `${pad(d)}Z`;
  const when = time
    ? [`DTSTART:${utc(eventStart({ date, time }))}`, `DTEND:${utc(eventEnd({ date, time, end }))}`]
    : [`DTSTART;VALUE=DATE:${day(date)}`, `DTEND;VALUE=DATE:${day(nextDay(date))}`];
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//charlesterrenal.com//events//EN",
    "BEGIN:VEVENT",
    `UID:${uid}@charlesterrenal.com`,
    `DTSTAMP:${utc(stamp)}`,
    ...when,
    `SUMMARY:${esc(title)}`,
    `LOCATION:${esc(location)}`,
    `URL:${url}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.flatMap(fold).map((l) => `${l}\r\n`).join("");
};
