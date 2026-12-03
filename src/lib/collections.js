import { getCollection } from "astro:content";

// drafts show in `astro dev` and `astro build --mode fixtures` (tests)
export const getPublished = async (name) =>
  (await getCollection(name, ({ data }) => import.meta.env.DEV || import.meta.env.MODE === "fixtures" || !data.draft))
    .sort((a, b) => b.data.date - a.data.date);

export const hasRecap = (entry) => Boolean(entry.body?.trim());
