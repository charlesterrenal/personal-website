// Events are Manila wall time (UTC+8, no DST); the build runs in UTC.
const manila = (date, hhmm) => new Date(`${date.toISOString().slice(0, 10)}T${hhmm}:00+08:00`);

export const eventStart = ({ date, time }) => manila(date, time ?? "00:00");

export const eventEnd = ({ date, time, end }) => {
  if (end) return manila(date, end);
  if (time) return new Date(manila(date, time).getTime() + 3600_000);
  return manila(date, "23:59");
};

export const splitEvents = (entries, now) => {
  const byStart = (a, b) => eventStart(a.data) - eventStart(b.data);
  const sorted = [...entries].sort(byStart);
  return {
    upcoming: sorted.filter((e) => eventEnd(e.data) >= now),
    past: sorted.filter((e) => eventEnd(e.data) < now).reverse(),
  };
};

export const latelyEvent = (entries, now) => {
  const { upcoming, past } = splitEvents(entries, now);
  if (upcoming[0]) return { label: "Next event", entry: upcoming[0] };
  if (past[0]) return { label: "Latest event", entry: past[0] };
  return null;
};
