import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const blog = defineCollection({
  loader: glob({ base: "./src/content/blog", pattern: "**/*.md" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      date: z.coerce.date(),
      description: z.string(),
      tags: z.array(z.string()).default([]),
      draft: z.boolean().default(false),
      cover: image().optional(),
    }),
});

// events and talks share one card shape; a non-empty Markdown body adds a recap page
const happening = ({ image }) =>
  z.object({
    title: z.string(),
    date: z.coerce.date(),
    role: z.string(),
    location: z.string(),
    photos: z.array(image()).max(3).default([]),
    link: z.url().optional(),
    draft: z.boolean().default(false),
  });

const events = defineCollection({
  loader: glob({ base: "./src/content/events", pattern: "**/*.md" }),
  schema: happening,
});

const talks = defineCollection({
  loader: glob({ base: "./src/content/talks", pattern: "**/*.md" }),
  schema: (ctx) =>
    happening(ctx).extend({
      event: z.string().optional(),
      slides: z.url().optional(),
    }),
});

export const collections = { blog, events, talks };
