# Portfolio Website

Source code for my personal website at [charlesterrenal.com](https://charlesterrenal.com): a minimalist portfolio covering my work in computer engineering, networking, and systems administration, plus a blog and pages for the events and talks I'm part of.

## Tech Stack

* **Frontend:** Astro 7 (static pages, Markdown content), a React 18 island for the contact form, Tailwind CSS
* **Contact form:** n8n webhook workflow, protected by Cloudflare Turnstile
* **Hosting:** Cloudflare Workers static assets: deployed on every push to `main`, rebuilt daily
* **Content editing:** [Pages CMS](https://pagescms.org) (`.pages.yml`)
* **Environment:** domain, Turnstile and hosting all on Cloudflare

## Local Development

Requires Node.js 22.23.4+ (Astro 7).

```bash
npm install
npm run dev       # dev server at http://localhost:4321 (shows drafts)
npm run build     # production build into dist/
npm run preview   # serve the production build locally
```

## Project Structure

* `src/pages/`: one file per route (`index.astro`, `blog/`, `events/`, `privacy.astro`, `404.astro`, `rss.xml.js`).
* `src/content/`: the Markdown posts and events. Schemas are in `src/content.config.ts`.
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
