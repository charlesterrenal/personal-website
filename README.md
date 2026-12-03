# Portfolio Website

Source code for my personal website at [charlesterrenal.com](https://charlesterrenal.com): a minimalist, self-hosted portfolio covering my work in computer engineering, networking, and systems administration, plus a blog and pages for the events and talks I'm part of.

## Tech Stack

* **Frontend:** Astro (static pages, Markdown content), React 18 islands, Tailwind CSS, Framer Motion
* **UI extras:** tsParticles (background), react-zoom-pan-pinch (image viewer), Lucide icons
* **Contact form:** n8n webhook workflow, protected by Cloudflare Turnstile
* **Hosting:** Docker + Nginx, served through Cloudflare
* **CI/CD:** GitHub Actions builds and publishes the image to GitHub Container Registry
* **Environment:** runs on [AHHS (A Humble Home Server)](https://github.com/charlesterrenal/ahhs)

## Local Development

Requires Node.js 22.23.4+ (Astro 7).

```bash
npm install
npm run dev       # dev server at http://localhost:4321 (shows drafts)
npm run build     # production build into dist/
npm run preview   # serve the production build locally
```

## Project Structure

* `src/pages/`: one file per route (`index.astro` is the homepage, plus `blog/`, `events/`, `talks/` and `rss.xml.js`).
* `src/layouts/`: `BaseLayout.astro` (head, nav, theme toggle, particles, footer) and `PostLayout.astro` (post and recap pages).
* `src/content/`: the Markdown posts, events and talks. Schemas are in `src/content.config.ts`.
* `src/App.jsx` and `src/components/`: the homepage, rendered as one React island, plus the shared React pieces.
* `public/`: files copied to the site root as-is, including `images/` (served at `/images/`), `404.html` and `theme.js` (sets light/dark before first paint).
* `Dockerfile`: builds the site with Node, then serves it with Nginx on port 3000.
* `astro.config.mjs`: site config, including the Content-Security-Policy that Astro writes into every page. Update it when adding a new external script, font, iframe or API (and the `<meta>` CSP in `public/404.html` if the 404 page needs it too).
* `nginx.conf`: Nginx server config, including the 404 page and the security headers a `<meta>` CSP can't set.
* `docker-compose.yml`: runs the published image on the server.
* `.github/workflows/`: CI pipeline that builds and pushes the image on every push to `main`.

## Writing

Add a Markdown file, commit, push, then redeploy. The file name becomes the URL (`my-post.md` becomes `/blog/my-post/`). Set `draft: true` to keep a post out of the live site; drafts still show in `npm run dev`. The `example-*.md` files in each folder show every field.

**Blog post**: `src/content/blog/<name>.md`

```md
---
title: setting up proxmox ha
date: 2026-12-02
description: One or two sentences for the blog list, RSS and link previews.
tags: [homelab, proxmox]
cover: ./setting-up-proxmox-ha/cover.webp   # optional
---

Post body in Markdown. Images go in a folder next to the post: ![alt](./setting-up-proxmox-ha/diagram.webp)
```

**Event or talk**: `src/content/events/<name>.md` or `src/content/talks/<name>.md`

```md
---
title: aws community day manila
date: 2026-11-15
role: volunteer                  # attendee, volunteer, organizer, speaker...
location: taguig
photos: [./aws-cd-mnl/1.webp]    # optional, up to 3
link: https://example.com        # optional
event: devfest manila            # talks only, optional: where the talk was given
slides: https://example.com      # talks only, optional
---

Optional recap. If there is any text here, the card gets a "read recap" link to its own page.
```

Images placed next to the Markdown are resized and converted to WebP on build.

## Images

Use WebP for photos and screenshots. Keep `og-image.png` as PNG, since some social sites mishandle WebP link previews. Keep full-resolution originals out of the repo.

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md).

## Contact

* **Website:** [charlesterrenal.com](https://charlesterrenal.com)
* **LinkedIn:** [linkedin.com/in/charlesterrenal](https://linkedin.com/in/charlesterrenal)
* **Email:** contact@charlesterrenal.com
