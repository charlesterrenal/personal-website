# Portfolio Website

Source code for my personal website at [charlesterrenal.com](https://charlesterrenal.com): a dark, story-led portfolio (about, expertise, work, experience, communities, contact), plus a blog and an events page for the tech events I attend, speak at or help run.

## Tech Stack

* **Frontend:** Astro 7 (static pages, Markdown content), a React 18 island for the contact form, Tailwind CSS 3
* **Contact form:** n8n webhook workflow, protected by Cloudflare Turnstile. It logs each message to a Google Sheet and sends two branded emails (to me and an auto-reply) from `contact@` through Resend. Templates and setup: `emails/`.
* **Hosting:** Cloudflare Workers static assets: deployed on every push to `main`, rebuilt daily
* **Analytics:** Cloudflare Web Analytics (cookieless, production builds only)
* **Content editing:** [Pages CMS](https://pagescms.org) (`.pages.yml`) for the blog and events
* **Environment:** domain, DNS, Turnstile, analytics and hosting all on Cloudflare

## Local Development

Requires Node.js 22.23.4+ (Astro 7).

```bash
npm install
npm run dev       # dev server at http://localhost:4321 (shows drafts)
npm run build     # production build into dist/
npm run preview   # serve the production build locally
npm test          # unit tests (tests/*.test.js)
npm run test:dist # builds twice (with the draft fixtures, then empty) and checks the output
npm run emails:preview  # fills the email templates with sample values into emails/preview/
```

## Project Structure

* `src/pages/`: one file per route (`index.astro`, `blog/`, `events/`, `privacy.astro`, `404.astro`, `rss.xml.js`).
* `src/data/home.js`: the homepage content (expertise, work, experience, communities). Edit it to add a project or community; images go in `src/assets/`.
* `src/components/home/`: one component per homepage section. Shared parts (top bar, footer, carousel, contact form) are in `src/components/`.
* `src/content/`: the Markdown posts and events. Schemas are in `src/content.config.ts`.
* `src/lib/`: helpers (dates, calendar links, socials, email address). `src/scripts/`: client scripts (motion, carousel, page transitions).
* `emails/`: the two contact email templates pasted into n8n, and `SETUP.md` for the mail setup.
* `tests/`: unit tests; `tests/dist/` checks the built site.
* `public/`: files copied to the site root as-is, including `images/` and `_headers` (response headers a `<meta>` CSP can't set, plus asset caching).
* `astro.config.mjs`: site config, including the Content-Security-Policy that Astro writes into every page as a `<meta>` tag. Update it when adding a new external script, font, iframe or API.
* `.pages.yml`: Pages CMS fields for the blog and events collections.
* `wrangler.jsonc`: Cloudflare Workers static-assets config (serves `dist/`).
* `.github/workflows/daily-build.yml`: rebuilds and deploys every day at 00:00 Manila time.

## Writing

Content is edited with [Pages CMS](https://pagescms.org): install its GitHub app on this repo and sign in. The `blog` and `events` collections are described in `.pages.yml`; saving commits the Markdown to `main` and Cloudflare deploys it. Editing the files by hand works too: the file name becomes the URL (`my-post.md` becomes `/blog/my-post/`), and images go next to the entry (`./my-post/cover.webp`) and are optimized on build.

Both collections launch empty. `example-post.md`, `example-event.md` and `example-talk.md` are `draft: true` test fixtures (`npm run test:dist` builds them with `astro build --mode fixtures`). Keep them as drafts: don't publish or delete them. `draft: true` hides an entry from the live site; drafts show in `npm run dev`.

**Blog post** (`src/content/blog/`): title, date, description, tags, draft, optional cover (`coverAlt` is required when a cover is set), Markdown body.

**Event or talk** (`src/content/events/`): title, date, optional time and end (24-hour `HH:MM`, Manila time; `end` needs `time` and must be later), role, location, optional event name, slides URL and event page URL, up to 3 photos (`src` and `alt`), draft. A talk is an event with role speaker. Any text in the body adds a recap page.

## Images

Use WebP for photos and screenshots. Keep `og-image.png` as PNG, since some social sites mishandle WebP link previews. Keep full-resolution originals out of the repo.

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md).

## Contact

* **Website:** [charlesterrenal.com](https://charlesterrenal.com)
* **LinkedIn:** [linkedin.com/in/charlesterrenal](https://linkedin.com/in/charlesterrenal)
* **Email:** contact@charlesterrenal.com
