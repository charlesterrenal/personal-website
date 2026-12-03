import { getCollection } from "astro:content";

// drafts show in `astro dev` only
export const getPublished = async (name) =>
  (await getCollection(name, ({ data }) => import.meta.env.DEV || !data.draft))
    .sort((a, b) => b.data.date - a.data.date);

export const hasRecap = (entry) => Boolean(entry.body?.trim());

export const formatDate = (date) =>
  date.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).toLowerCase();
