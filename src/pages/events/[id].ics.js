import { getPublished, hasRecap } from "../../lib/collections.js";
import { toIcs } from "../../lib/calendar.js";

export const getStaticPaths = async () =>
  (await getPublished("events")).map((entry) => ({ params: { id: entry.id }, props: { entry } }));

export const GET = ({ props: { entry }, site }) => {
  const { data, id } = entry;
  const url = hasRecap(entry) ? new URL(`/events/${id}/`, site).href : (data.link ?? new URL("/events/", site).href);
  return new Response(toIcs({ uid: id, ...data, url }, new Date()), {
    headers: { "Content-Type": "text/calendar; charset=utf-8" },
  });
};
