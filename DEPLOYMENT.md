# Deployment Guide

The site is static (`npm run build` writes `dist/`). It is hosted on **Cloudflare Workers static assets** (config: `wrangler.jsonc`, headers: `public/_headers`). Cloudflare steers new projects to Workers over Pages: <https://developers.cloudflare.com/workers/static-assets/> and the Astro guide <https://developers.cloudflare.com/workers/framework-guides/web-apps/astro/>.

* **Deploy on push:** Workers Builds (Cloudflare's Git integration) builds and deploys on every push to `main`, including Pages CMS commits.
* **Daily build:** `.github/workflows/daily-build.yml` runs at 16:00 UTC (00:00 Manila), builds and deploys with `wrangler`, so Upcoming events move to Past without a push. Run it by hand from the Actions tab (`workflow_dispatch`) when needed.
* **Node:** `.node-version` pins 22.23.4 (Astro 7 needs >= 22.23.4); `package.json` has the same `engines`.
* **Cache:** Workers static assets sends `Cache-Control: public, max-age=0, must-revalidate` by default, so every deploy shows up right away. `/_astro/*` (hashed files) is cached for a year via `_headers`.

## One-time setup (manual: needs your accounts)

Done in December 2026: `charlesterrenal.com` and `www` serve this Worker since 2026-12-05 (`www` redirects to the root). Left from step 7: test the live form, trim the n8n `Valid?` list (`emails/SETUP.md` step 8), change the C mark `src` in both n8n email nodes, and stop the old container. Keep the steps below for a rebuild from scratch.

1. **Create the Worker from the repo.** Cloudflare dashboard, Workers & Pages, Create, Import a repository, pick this repo. The Worker name must be `personal-website` (the `name` in `wrangler.jsonc`) or the build fails.
2. **Build settings:** build command `npm run build`, deploy command `npx wrangler deploy`, root directory `/`. Docs: <https://developers.cloudflare.com/workers/ci-cd/builds/configuration/>.
3. **Node version:** Workers Builds reads `.node-version` from the repo. If the build log shows an older Node, set the build variable `NODE_VERSION=22.23.4` under Settings, Build, Variables.
4. **Check the new deploy** at the `*.workers.dev` URL: pages, `/404`, fonts, the contact form, and the response headers (`X-Frame-Options`, the `/_astro/*` cache header). The form test only works if the Turnstile widget's allowed hostnames and the n8n webhook's CORS origin both include the `*.workers.dev` host; add it for the test (and remove it later if you like), or the form fails there even though the deploy is fine.
5. **GitHub secrets for the daily build** (repo Settings, Secrets and variables, Actions): `CLOUDFLARE_API_TOKEN` (from the "Edit Cloudflare Workers" token template, <https://developers.cloudflare.com/fundamentals/api/get-started/create-token/>) and `CLOUDFLARE_ACCOUNT_ID` (shown in the dashboard under Workers & Pages). Then run the workflow once from the Actions tab to confirm it deploys.
6. **Turnstile:** in the Cloudflare dashboard, open the widget with site key `0x4AAAAAAD7QAbgaqffQNNkX` and set Widget Mode to **Invisible**.
7. **Custom domain and DNS:** if the domain pointed at a Cloudflare Tunnel, remove its hostnames from the `cloudflared` ingress and delete the Tunnel DNS rows first. Then Worker, Settings, Domains & Routes, add `charlesterrenal.com` and `www` as custom domains. This moves the domain to the new deploy, so do it only after step 4. Then stop the old container on the server.
   After the domain moves: in n8n, set the C mark `src` in both `Email to Self` and `Email to Client` to `https://charlesterrenal.com/images/email/c-mark.png` (`emails/*.html` already use it). Send one test message to check the image loads.
8. **Pages CMS:** install the Pages CMS GitHub app on this repo (<https://github.com/apps/pages-cms>), sign in at <https://app.pagescms.org>, and check that `blog` and `events` list the example entries and that an edit saves as a commit. Upload a test image and check that it lands next to the entry and that the build resolves it; if not, adjust the media `output` in `.pages.yml`.

## Analytics

Cloudflare Web Analytics, site token in `src/layouts/BaseLayout.astro` (public by design). The beacon loads only in production builds. Automatic setup must stay off in the Web Analytics site settings, or Cloudflare injects a second beacon that the CSP blocks. The CSP allows `static.cloudflareinsights.com` (script) and `cloudflareinsights.com` (connect) in `astro.config.mjs`.

## Security hardening (dashboard settings)

From the 2026-12-05 audit. The site headers, CSP, form validation and dependencies passed; these settings live outside the repo:

- [ ] **n8n editor:** Cloudflare Zero Trust, Access, add an application for `n8n.charlesterrenal.com` that requires login, with a Bypass policy for the path `/webhook/*` so the contact form still works. Turn on 2FA for the n8n account.
- [ ] **DMARC:** DNS TXT record `_dmarc` with `v=DMARC1; p=none; rua=mailto:contact@charlesterrenal.com`. Move to `p=quarantine` after a few clean weeks of reports.
- [ ] **HSTS:** SSL/TLS, Edge Certificates, HSTS on, max-age 6 months, subdomains off at first.
- [ ] **Minimum TLS:** SSL/TLS, Edge Certificates, Minimum TLS Version 1.2.
- [ ] **Webhook CORS:** n8n Webhook node, Options, Allowed Origins `https://charlesterrenal.com`.
- [ ] **Rate limit:** Security, WAF, Rate limiting rules: one rule on `n8n.charlesterrenal.com` path `/webhook/` (for example 5 requests per 10 seconds per IP, block).
- [ ] **workers.dev:** Worker, Settings, Domains & Routes: turn off the `workers.dev` route and Preview URLs, so the site has one public address.
- [ ] Optional: CAA record limiting certificates to the CAs Cloudflare uses.

## Rolling back

Cloudflare dashboard, the Worker, Deployments tab: pick a previous version and roll back to it (<https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/>). Or revert the commit on `main` and let it redeploy.

## Scheduled workflow note

GitHub turns off scheduled workflows after 60 days with no repository activity. If Upcoming events stop moving to Past, open the Actions tab, select "Daily build" and click Enable workflow. A Pages CMS commit counts as activity.

## Troubleshooting

* **Build fails on Node:** see step 3.
* **Build fails on the Worker name:** the dashboard name must equal `name` in `wrangler.jsonc`.
* **Stale Upcoming:** run "Daily build" by hand, then check the 60-day note above.
