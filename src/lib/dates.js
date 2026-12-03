const utc = (date, opts) => date.toLocaleDateString("en-US", { timeZone: "UTC", ...opts });

export const formatDate = (date) => utc(date, { month: "short", day: "numeric", year: "numeric" });
export const formatBigDate = (date) => formatDate(date).toUpperCase();
export const formatWeekday = (date) => utc(date, { weekday: "long" });

const to12h = (t) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

export const formatTimeRange = (time, end) =>
  time ? (end ? `${to12h(time)} – ${to12h(end)}` : to12h(time)) : null;
