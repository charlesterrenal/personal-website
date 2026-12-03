import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const blog = defineCollection({
  loader: glob({ base: "./src/content/blog", pattern: "**/*.md" }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        date: z.coerce.date(),
        description: z.string(),
        tags: z.array(z.string()).default([]),
        draft: z.boolean().default(false),
        cover: image().optional(),
        coverAlt: z.string().min(1).optional(),
      })
      .refine((d) => !d.cover || d.coverAlt, { message: "coverAlt is required when cover is set", path: ["coverAlt"] }),
});

const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "use 24-hour HH:MM");

// events include talks (role: speaker); a non-empty Markdown body adds a recap page
const events = defineCollection({
  loader: glob({ base: "./src/content/events", pattern: "**/*.md" }),
  schema: ({ image }) =>
    z
      .object({
          title: z.string(),
          date: z.coerce.date(),
          time: hhmm.optional(),
          end: hhmm.optional(),
          role: z.string(),
          location: z.string(),
          event: z.string().optional(),
          slides: z.url().optional(),
          link: z.url().optional(),
          photos: z.array(z.object({ src: image(), alt: z.string().min(1) })).max(3).default([]),
          draft: z.boolean().default(false),
        })
        .refine((d) => !d.end || d.time, { message: "end requires time", path: ["end"] })
        .refine((d) => !d.end || !d.time || d.end > d.time, { message: "end must be later than time (no overnight events)", path: ["end"] }),
  });
  
  export const collections = { blog, events };
