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

export const hasRecap = (entry) => Boolean(entry.body?.trim());

// Homepage Lately: the next event, then the newest past events and posts by date.
export const latelyFeed = (posts, events, now, limit = 3) => {
  const { upcoming, past } = splitEvents(events, now);
  const ev = (kind) => (entry) => ({
    kind, entry, date: entry.data.date, line: entry.data.role,
    href: hasRecap(entry) ? `/events/${entry.id}/` : "/events/",
  });
  const rest = [
    ...past.map(ev("Event")),
    ...posts.map((entry) => ({ kind: "Post", entry, date: entry.data.date, line: entry.data.description, href: `/blog/${entry.id}/` })),
  ].sort((a, b) => b.date - a.date);
  return [...upcoming.slice(0, 1).map(ev("Next event")), ...rest].slice(0, limit);
};
