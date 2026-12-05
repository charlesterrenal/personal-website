import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { page, count } from "./helpers.js";

test("talks route is gone", () => assert.equal(existsSync("dist/talks/index.html"), false));
test("no page links to /talks/", () => {
  for (const p of ["/", "/blog/", "/events/"]) assert.equal(page(p).includes('href="/talks/'), false);
});

for (const p of ["/", "/blog/", "/events/"]) {
  test(`${p}: one main, skip link first`, () => { const h = page(p);
    assert.equal(count(h, /<main id="main-content"/g), 1);
    assert.ok(h.indexOf('href="#main-content"') < h.indexOf("<nav")); });
}
test("no theme script, dark-only html", () => { const h = page("/blog/");
  assert.equal(h.includes("theme.js"), false); assert.match(h, /<meta name="color-scheme" content="dark"/); });
test("brand favicon and share image", () => { const h = page("/");
  assert.match(h, /rel="icon"[^>]*href="\/favicon\.svg"/); assert.match(h, /og:image" content="[^"]*\/images\/og-image\.png"/); });
test("blog nav link is current on /blog/", () => assert.match(page("/blog/"), /href="\/blog\/"[^>]*aria-current="page"/));

test("/blog/: one h1, text BLOG", () => { const h = page("/blog/");
  assert.equal(count(h, /<h1/g), 1); assert.match(h, /<h1[^>]*>\s*Blog\s*(<span[^>]*aria-hidden="true"[^>]*><\/span>)?\s*<\/h1>/i); });
test("blog rows: exactly one link each", () => { const h = page("/blog/");
  const rows = h.split("data-row").slice(1); assert.ok(rows.length > 0);
  for (const r of rows) assert.equal(count(r.split("</li>")[0], /<a[\s>]/g), 1); });
test("blog post: one h1, back link, cover alt", () => { const h = page("/blog/example-post/");
  assert.equal(count(h, /<h1/g), 1);
  assert.match(h, /<a[^>]*href="\/blog\/"[^>]*>[\s\S]*?All posts/);
  for (const img of h.match(/<img[^>]*>/g) || []) if (img.includes("cover")) assert.match(img, /alt="[^"]+"/); });

test("/events/: one h1, Upcoming block with calendar links and an h2 title", () => { const h = page("/events/");
  assert.equal(count(h, /<h1/g), 1); assert.ok(h.includes(">Upcoming<"));
  const u = h.slice(h.indexOf(">Upcoming<"), h.indexOf(">Past<"));
  assert.match(u, /<h2[^>]*>example upcoming event<\/h2>/); assert.equal(count(u, /<h3/g), 0);
  assert.match(u, /href="https:\/\/calendar\.google\.com\/calendar\/render\?[^"]*ctz=Asia%2FManila/);
  assert.match(u, /href="\/events\/example-upcoming\.ics"/); });
test("blank optional frontmatter (\"\") builds as not set: no Event page link on the upcoming block", () => { const h = page("/events/");
  assert.equal(count(h.slice(h.indexOf(">Upcoming<"), h.indexOf(">Past<")), /Event page/g), 0); });
test("/events/: photo buttons are labelled and grouped", () => { const h = page("/events/");
  const btns = h.match(/<button[^>]*data-photo-index[^>]*>/g) || []; assert.ok(btns.length > 0);
  for (const b of btns) assert.match(b, /aria-label="Open photo \d+ of \d+: [^"]+"/);
  assert.match(h, /data-photo-group[^>]*data-event-title="[^"]+"|data-event-title="[^"]+"[^>]*data-photo-group/); });
test("/events/: rows have recap, event line and slides links", () => { const h = page("/events/");
  assert.match(h, /href="\/events\/example-event\/"[^>]*>[\s\S]*?Read recap/); assert.match(h, /Slides/); assert.match(h, /example meetup/); });
test("/events/ and recap: external links announce new tab", () => {
  for (const p of ["/events/", "/events/example-event/"]) for (const a of page(p).match(/<a[^>]*target="_blank"[\s\S]*?<\/a>/g) || [])
    assert.match(a, /\(opens in a new tab\)/); });
test("recap: one h1, back link, photos are viewer buttons", () => { const h = page("/events/example-event/");
  assert.equal(count(h, /<h1/g), 1); assert.match(h, /<a[^>]*href="\/events\/"[^>]*>[\s\S]*?All events/);
  assert.ok(count(h, /<button[^>]*data-photo-index/g) >= 2); });

test("photo viewer: exactly one labelled dialog on /events/ and the recap", () => {
  for (const p of ["/events/", "/events/example-event/"]) { const h = page(p);
    assert.equal(count(h, /<dialog id="photo-viewer"/g), 1);
    assert.match(h, /<dialog id="photo-viewer"[^>]*aria-label="Photo viewer"/); } });

test("/: one h1, decorative marquee hidden, about and expertise sections", () => { const h = page("/");
  assert.equal(count(h, /<h1/g), 1);
  assert.match(h, /data-marquee[^>]*aria-hidden="true"|aria-hidden="true"[^>]*data-marquee/);
  assert.match(h, /id="about"/); assert.match(h, /id="expertise"/); });

test("/: hero images have alt, Currently at line, See my work links to #work", () => { const h = page("/");
  const hero = h.slice(h.indexOf("<main"), h.indexOf('id="about"'));
  const imgs = hero.match(/<img[^>]*>/g) || []; assert.ok(imgs.length > 0);
  for (const i of imgs) assert.match(i, /alt="[^"]+"/);
  assert.match(hero, /Currently at/); assert.match(hero, /<a[^>]*href="#work"[^>]*>[\s\S]*?See my work/); });

test("/: work, experience, communities sections, no boxed carousel buttons", () => { const h = page("/");
  for (const id of ["work", "experience", "communities"]) assert.match(h, new RegExp(`<section[^>]*id="${id}"`));
  const s = h.slice(h.indexOf('id="work"'), h.indexOf('id="contact"'));
  const buttons = s.match(/<button[^>]*>/g) || [];
  for (const b of buttons) assert.doesNotMatch(b, /\bborder\b|\brounded|bg-/); });

test("/: lately and contact sections, no company field anywhere", () => { const h = page("/");
  assert.match(h, /<section[^>]*id="lately"/); assert.match(h, /<section[^>]*id="contact"/);
  assert.equal(/name=["']company["']|&quot;company&quot;|\bcompany:/.test(h.slice(h.indexOf('id="contact"'))), false); });
test("lately: a feed of 3 rows, next event first, both all-links, no BLOG/EVENTS names", () => {
  const h = page("/"); const i = h.indexOf('id="lately"'); assert.ok(i >= 0);
  const s = h.slice(i, h.indexOf("</section>", i));
  const rows = s.match(/<li[^>]*data-feed-row[\s\S]*?<\/li>/g) || []; assert.equal(rows.length, 3);
  assert.match(rows[0], />Next event</);
  for (const r of rows) { assert.equal((r.match(/<a[\s>]/g) || []).length, 1); assert.match(r, /<time datetime="/); }
  assert.match(s, /href="\/blog\/"[^>]*>All posts</); assert.match(s, /href="\/events\/"[^>]*>All events</);
  assert.doesNotMatch(s, /<h3[^>]*>\s*(Blog|Events)\s*<\/h3>/);
});

test("404.html: noindex, one h1, no footer", () => { const h = readFileSync("dist/404.html", "utf8");
  assert.match(h, /<meta name="robots" content="noindex"/); assert.equal(count(h, "<h1"), 1); assert.equal(h.includes("<footer"), false); });
test("/privacy/: one h1, footer links to it", () => {
  assert.equal(count(page("/privacy/"), "<h1"), 1); assert.match(page("/blog/"), /<footer[\s\S]*href="\/privacy\/"/); });

test("pre-paint script ships inline on every page and its hash is in the CSP", () => {
  for (const p of ["/", "/blog/", "/events/", "/privacy/", "/blog/example-post/"]) { const h = page(p);
    const m = h.match(/<script>([\s\S]*?)<\/script>/); // first plain inline script in head
    assert.ok(m && m[1].includes("sessionStorage"));
    const hash = createHash("sha256").update(m[1]).digest("base64");
    assert.ok(h.includes(`'sha256-${hash}'`), `CSP lacks the pre-paint hash on ${p}`);
    assert.equal(/class="[^"]*(intro-run|pt-in)/.test(h.split("<body")[0]), false); } }); // never server-rendered
test("transition cover on every page: hidden popover, top-bar dot hook", () => {
  for (const p of ["/", "/blog/", "/events/", "/privacy/", "/blog/example-post/"]) { const h = page(p);
    assert.equal(count(h, /<div id="pt" popover="manual" aria-hidden="true"/g), 1);
    assert.ok(h.indexOf('id="pt"') < h.indexOf('href="#main-content"'));
    assert.ok(count(h, /data-c-dot/g) >= 2); } });
test("both covers carry the CSS failsafe", () => {
  const css = readdirSync("dist/_astro").filter((f) => f.endsWith(".css")).map((f) => readFileSync(`dist/_astro/${f}`, "utf8")).join("");
  assert.match(css, /@keyframes cover-failsafe/); assert.match(css, /\.pt-in [^{]*\.pt[^{]*\{[^}]*cover-failsafe/); });

test("intro layer only on /, hidden from screen readers; hero text unchanged", () => {
  const h = page("/");
  assert.equal(count(h, /<div class="intro-layer" aria-hidden="true" data-intro/g), 1);
  for (const p of ["/blog/", "/events/", "/privacy/"]) assert.equal(page(p).includes("data-intro"), false);
  assert.equal(count(h, /\sdata-word[\s>]/g), 10);
  assert.equal(count(h, /\sdata-line[\s>]/g), 3); // attributes only: Astro inlines the intro script, whose selectors name them too
  const text = h.match(/<h1[\s\S]*?<\/h1>/)[0].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  assert.equal(text, "I build things, and build up the people around them.");
  assert.equal(count(h, /\sdata-c-mark[\s>]/g), 1); });

test("/: About reads as an opening quote + two quotes with pink key words", () => {
  const h = page("/"); const a = h.slice(h.indexOf('id="about"'), h.indexOf('id="expertise"'));
  const text = (s) => s.replace(/<[^>]+>/g, "").replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
  const ps = [...a.matchAll(/<p[^>]*data-about-quote[^>]*>([\s\S]*?)<\/p>/g)].map((m) => text(m[1]));
  assert.deepEqual(ps, [
    "I usually don't have the title. I'm just the one who speaks up first.",
    "What pulls me in isn't getting something to work. It's how I get it there. I love that process, and once I start something, I see it through.",
    "Pressure is part of anything worth doing, and I see it as a blessing. When a team is struggling, I want to be in it with them first. Then, when it matters, I take the lead, because people follow an example. Making the call under pressure is what builds a leader, and that's who I'm becoming.",
  ]);
  assert.equal(count(a, /class="[^"]*text-accent-text[^"]*"/g) >= 5, true);
  assert.equal(a.includes("network engineer"), false);
});

test("/: Expertise has the six areas in order with their logos", () => {
  const h = page("/"); const x = h.slice(h.indexOf('id="expertise"'), h.indexOf('id="work"'));
  const names = [...x.matchAll(/<h3[^>]*>([^<]+)<\/h3>/g)].map((m) => m[1].replace("&amp;", "&").trim());
  assert.deepEqual(names, ["Networking", "Cloud", "Homelab", "Web & IoT", "AI & Automation", "Productivity"]);
  for (const n of ["AWS", "Azure", "Google Cloud", "Cloudflare", "Microsoft 365", "Notion", "Obsidian", "Slack", "Figma", "Canva", "GNS3"])
    assert.match(x, new RegExp(`<span class="sr-only"[^>]*>${n}</span>`));
  for (const n of ["EVE-NG", "Portainer", "bash", "OpenRouter"]) assert.equal(x.includes(`>${n}<`), false);
  assert.equal(count(x, /<span class="sr-only"/g), 34);
});

test("/: Expertise is a two-column grid of six cells", () => {
  const h = page("/"); const x = h.slice(h.indexOf('id="expertise"'), h.indexOf('id="work"'));
  assert.match(x, /<ul class="[^"]*md:grid-cols-2/);
  assert.equal((x.match(/class="[^"]*xp-row/g) || []).length, 6);
});

test("/: Work shows the five projects in order", () => {
  const h = page("/"); const w = h.slice(h.indexOf('id="work"'), h.indexOf('id="experience"'));
  const names = [...w.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/g)].map((m) => m[1].replace(/<[^>]+>/g, "").replace(/\(opens in a new tab\)/, "").trim());
  assert.deepEqual(names, ["HackathonsPH", "SmartH2wo", "Memory Hub", "Orbit", "AHHS"]);
  assert.equal(w.includes("[Project name]"), false);
});

test("/: Work cards: images, links, logos, dots start on SmartH2wo", () => {
  const h = page("/"); const w = h.slice(h.indexOf('id="work"'), h.indexOf('id="experience"'));
  const cards = w.split('class="cs-slide wk-card').slice(1);
  assert.equal(cards.length, 5);
  for (const c of cards) assert.match(c, /<img[^>]*alt="[^"]+"[^>]*src="[^"]+\.webp"|<img[^>]*src="[^"]+\.webp"[^>]*alt="[^"]+"/); // every project ships a webp screenshot
  for (const u of ["https://www.hackathons.ph", "https://github.com/charlesterrenal/smarth2wo", "https://github.com/charlesterrenal/memory-hub", "https://github.com/charlesterrenal/orbit-dashboard", "https://github.com/charlesterrenal/ahhs"])
    assert.match(w, new RegExp(`<a[^>]*href="${u.replace(/\./g, "\\.")}"[^>]*target="_blank"[^>]*>[\\s\\S]*?\\(opens in a new tab\\)`));
  for (const n of ["Next.js", "Supabase", "Markdown", "Vite", "Tailscale"]) assert.match(w, new RegExp(`<span class="sr-only"[^>]*>${n.replace(/\./g, "\\.")}</span>`));
  const dots = [...w.matchAll(/<button[^>]*data-dot[^>]*>/g)].map((m) => m[0]);
  assert.equal(dots.length, 5);
  assert.deepEqual(dots.map((d) => d.match(/aria-label="([^"]+)"/)[1]), ["HackathonsPH", "SmartH2wo", "Memory Hub", "Orbit", "AHHS"]);
  assert.deepEqual(dots.map((d) => /aria-current="true"/.test(d)), [false, true, false, false, false]);
  for (const d of dots) assert.match(d, /\bh-11\b/), assert.match(d, /\bw-6\b/);
  for (const n of ["Next.js", "Supabase"]) assert.match(w, new RegExp(`title="${n.replace(/\./g, "\\.")}"`)); // logo names on hover, like Expertise
  assert.equal(w.includes("data-count"), false);
  const cm = h.slice(h.indexOf('id="communities"')); const c = cm.slice(0, cm.indexOf("</section>"));
  assert.equal(count(c, /data-dot\b/g), 4); // CNCP, StellarPH, ICPEP.SE, Tutorials Dojo
  assert.equal(count(c, /aria-current="true"/g), 1);
});
test("no arrows in link text on any built page", () => {
  const files = ["/", "/blog/", "/events/", "/privacy/"].map((p) => page(p));
  for (const dir of ["blog", "events"]) for (const d of readdirSync(`dist/${dir}`, { withFileTypes: true })) if (d.isDirectory()) files.push(page(`/${dir}/${d.name}/`));
  files.push(readFileSync("dist/404.html", "utf8"));
  for (const h of files) for (const a of h.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)) assert.doesNotMatch(a[1], /[→↗←↑]/, a[0].slice(0, 120));
  for (const h of files) assert.equal(/<footer[\s\S]*<svg[^>]*viewBox="0 0 16 16"/.test(h), false); // Elsewhere ↗ icons gone
  for (const h of files) for (const a of h.matchAll(/<a\s[^>]*href=[^>]*>([\s\S]*?)<\/a>/g)) assert.doesNotMatch(a[1], /<svg/, a[0].slice(0, 120)); // no arrow icons in any link (footer, contact, menu)
});
test("links that only an arrow marked are underlined", () => {
  const paths = ["/events/"];
  for (const d of readdirSync("dist/events", { withFileTypes: true })) if (d.isDirectory()) paths.push(`/events/${d.name}/`);
  const seen = {};
  for (const p of paths) for (const label of ["Event page", "Slides", "All events"]) for (const a of page(p).matchAll(new RegExp(`<a\\b[^>]*>\\s*${label}`, "g"))) {
    seen[label] = (seen[label] || 0) + 1;
    assert.match(a[0], /\bunderline\b/, label);
  }
  assert.ok(seen["All events"] > 0, "All events link not found"); // the check must actually match something
  assert.ok(seen["Event page"] > 0 || seen["Slides"] > 0 || paths.length === 1, "no event link found");
});

test("back-to-top box on footer pages, hands over to the footer link", () => {
  const h = page("/");
  const box = h.match(/<a[^>]*data-back-top[^>]*>[\s\S]*?<\/a>/)?.[0] ?? "";
  assert.match(box, /href="#top"/);
  assert.match(box, /aria-label="Back to top"/);
  assert.match(box, /\binvisible\b/); // hidden (not a tab stop) until the top bar scrolls away
  assert.match(box, />\s*TOP\s*</);
  assert.match(box, /data-state="fold"/); // starts folded, unfolds on scroll
  for (const part of ["data-btt-ol", "data-btt-sq", "data-btt-word"]) assert.match(box, new RegExp(part));
  assert.match(h.slice(h.indexOf("data-footer-row")), /<span[^>]*data-footer-top-sq/); // the square the box is absorbed into
  assert.match(h, /<header[^>]*id="top"[^>]*tabindex="-1"|<header[^>]*tabindex="-1"[^>]*id="top"/);
  const row = h.slice(h.indexOf("data-footer-row"));
  assert.match(row, /<a href="#top"[^>]*>[\s\S]*?bg-accent[\s\S]*?Back to top\s*<\/a>/); // pink square + label, no arrow
  assert.equal(readFileSync("dist/404.html", "utf8").includes("data-back-top"), false);
});

// texture: grain + halftone edges (docs/superpowers/specs/2026-12-05-texture-design.md)
const css = () => readdirSync("dist/_astro").filter((f) => f.endsWith(".css")).map((f) => readFileSync(`dist/_astro/${f}`, "utf8")).join("\n");

test("grain: exactly one decorative overlay per page", () => {
  const pages = ["/", "/blog/", "/events/", "/privacy/"].map((p) => page(p)).concat(readFileSync("dist/404.html", "utf8"));
  for (const h of pages) { const tags = h.match(/<div[^>]*data-grain[^>]*>/g) || [];
    assert.equal(tags.length, 1); assert.match(tags[0], /aria-hidden="true"/); }
});
test("texture assets ship within budget", () => {
  const size = (f) => statSync(`dist/images/texture/${f}`).size;
  assert.ok(size("grain.webp") <= 25000);
  for (const f of ["halftone-y.png", "halftone-x.png", "halftone-fine-y.png"]) assert.ok(size(f) <= 8000, f);
});
test("global CSS: grain fixed, inert, above the intro; textures off in print and forced colors", () => { const c = css();
  assert.match(c, /\[data-grain\]\{[^}]*position:fixed/); assert.match(c, /\[data-grain\]\{[^}]*pointer-events:none/);
  assert.match(c, /\[data-grain\]\{[^}]*z-index:70/); assert.match(c, /\/images\/texture\/grain\.webp/);
  assert.match(c, /\/images\/texture\/halftone-y\.png/); assert.match(c, /\/images\/texture\/halftone-x\.png/);
  assert.match(c, /@media (print|\(forced-colors:active\))[^{]*\{\[data-grain\],\[data-halftone\]\{display:none!important/); // !important: md:block/lg:block come later in the cascade
});

const section = (h, start) => { const i = h.indexOf(start); assert.ok(i >= 0, start); return h.slice(i, h.indexOf("</section>", i)); };
const bands = (s) => (s.match(/<span[^>]*data-halftone="(top|bottom|left|right)"[^>]*>/g) || []);

test("hero: halftone bottom + left inside the photo, after the fade", () => { const s = section(page("/"), '<section class="hero');
  const b = bands(s); assert.equal(b.length, 2);
  assert.ok(s.indexOf('data-halftone="bottom"') > s.indexOf('class="fade'));
  assert.ok(s.indexOf('data-halftone="left"') > s.indexOf('class="fade'));
  for (const t of b) assert.match(t, /aria-hidden="true"/);
});
test("contact: halftone top, bottom and right on the photo", () => { const s = section(page("/"), 'id="contact"');
  const b = bands(s).join(" "); assert.equal(bands(s).length, 3);
  for (const d of ["top", "bottom", "right"]) assert.match(b, new RegExp(`data-halftone="${d}"`));
});
test("communities: never dotted", () => assert.equal(bands(section(page("/"), 'id="communities"')).length, 0));
test("about: Katakuri gets one fine bottom band", () => { const s = section(page("/"), 'id="about"');
  const b = bands(s); assert.equal(b.length, 1); assert.match(b[0], /data-halftone="bottom"/);
});
test("cracks: the low left group is moved up 170 units", () => { const s = section(page("/"), 'id="about"');
  const g = s.match(/<g transform="translate\(0 -170\)">([\s\S]*?)<\/g>/); assert.ok(g);
  assert.equal((g[1].match(/<path /g) || []).length, 3);
  for (const id of ["Vector_7", "Vector_8", "Vector_9"]) assert.match(g[1], new RegExp(`id="${id}"`));
});
test("carousels: one labelled pause button after the dots, only when looping", () => { const h = page("/");
  for (const id of ['id="work"', 'id="communities"']) { const i = h.indexOf(id); assert.ok(i >= 0, id);
    const s = h.slice(i, h.indexOf("</section>", i));
    const b = s.match(/<button[^>]*data-pause[^>]*>/g) || []; assert.equal(b.length, 1);
    assert.match(b[0], /aria-label="Pause slideshow"/); assert.match(b[0], /type="button"/);
    assert.ok(s.indexOf("data-pause") > s.indexOf("data-dots")); } });
test("carousel CSS: progress bar animation, smooth and freezable", () => { const c = css();
  assert.match(c, /@keyframes cs-progress/); assert.match(c, /animation-play-state:paused/);
  // smooth: scale the fill (sub-pixel, compositor), never animate width (snaps to 24 whole pixels)
  assert.match(c, /@keyframes cs-progress\s*\{[^}]*transform:\s*scaleX\(1\)/); });
test("communities: desktop caption scales with the slide (--u), so short windows don't squash the photo under big text", () => {
  const s = section(page("/"), 'id="communities"');
  const cap = s.match(/<div[^>]*data-caption[^>]*>[\s\S]*?<\/h3>/)[0];
  assert.match(cap, /lg:text-\[max\(32px,calc\(64\*var\(--u\)\)\)\]/);
  assert.match(cap, /lg:bottom-\[calc\(28\*var\(--u\)\)\]/);
});
test("carousel CSS: the loop jump only freezes the slide row, and dots glide between widths", () => { const c = css();
  assert.match(c, /\.cs-jump \.cs-track/);
  assert.doesNotMatch(c, /\.cs-jump \*/); // would also freeze the dots at every loop wrap
  assert.match(c, /\.cs-dot\{[^}]*transition:[^};]*width/); });
test("contact: email is 28 phone, 48 tablet (Figma 119:68 / 140:124)", () => {
  const a = section(page("/"), 'id="contact"').match(/<a[^>]*href="mailto:[^>]*>/)[0];
  assert.match(a, /text-\[28px\]/); assert.match(a, /md:text-\[48px\]/);
});
test("expertise: Docker uses its brand blue #2496ED (as in Figma)", () => { const h = page("/");
  assert.match(h, /#2496ED/i); assert.doesNotMatch(h, /#6172FF/i); });
test("recap: a photo never grows past a third of the row, so one photo isn't stretched full width", () => {
  const h = page("/events/example-event/");
  const b = h.match(/<button[^>]*data-photo-index[^>]*>/g) || []; assert.ok(b.length > 0);
  for (const x of b) assert.match(x, /md:max-w-\[calc\(\(100%-40px\)\/3\)\]/);
});

test("/: contact form ships the send-motion markup and CSS", () => {
  const h = page("/"); const c = h.slice(h.indexOf('id="contact"'));
  assert.match(c, /data-cf-stage/);
  const icon = c.match(/<span[^>]*data-cf-icon[^>]*>[\s\S]*?<\/span>\s*<\/span>/)?.[0] ?? "";
  assert.match(icon, /<svg/); assert.match(icon, /data-cf-sq/);
  const css = readdirSync("dist/_astro").filter((f) => f.endsWith(".css")).map((f) => readFileSync(`dist/_astro/${f}`, "utf8")).join("");
  assert.match(css, /@keyframes cf-tick/); assert.match(css, /@keyframes cf-snap/);
  assert.match(css, /prefers-reduced-motion:\s*reduce\)[^@]*data-cf-/); // the cf rules have their reduced-motion override
});

test("contact form: a closed error box leaves the tab order and the button stays busy while the form fades", () => {
  const css = readdirSync("dist/_astro").filter((f) => f.endsWith(".css")).map((f) => readFileSync(`dist/_astro/${f}`, "utf8")).join("");
  assert.match(css, /\[data-cf-err\]\{[^}]*visibility:hidden/); // hidden once closed: no invisible tabbable mailto link
  assert.match(css, /\[data-cf-err\]\[data-open\]\{[^}]*visibility:visible/);
  const src = readFileSync("src/components/ContactForm.jsx", "utf8"); // "leaving" isn't rendered at build time, so read the source
  assert.match(src, /data-sending=\{busy \?/); assert.match(src, /\{busy \? "Sending…" : "Send message"\}/);
});

test("/: contact form offers the four categories in order", () => {
  const c = page("/").slice(page("/").indexOf('id="contact"'));
  const v = [...c.matchAll(/<option[^>]*value="([^"]*)"/g)].map((m) => m[1]).filter(Boolean);
  assert.deepEqual(v, ["Project or collaboration", "Speaking or community", "Work or hiring", "Something else"]);
});

test("/privacy/: names the Sheet copy, the confirmation email, Resend and Google", () => {
  const h = page("/privacy/");
  assert.match(h, /Google Sheet/); assert.match(h, /confirmation email/);
  assert.match(h, /Google also stores the contact sheet and my email inbox/); assert.match(h, /and my replies/);
  assert.match(h, /href="https:\/\/resend\.com\/legal\/privacy-policy"/);
  assert.match(h, /href="https:\/\/policies\.google\.com\/privacy"/);
  assert.equal(h.includes("keeps no copy"), false);
});

test("contact: a taller message box lifts the desktop photo's bottom instead of stretching it", () => {
  const s = section(page("/"), 'id="contact"');
  assert.match(s.match(/<div class="pointer-events-none absolute[^"]*"/)[0], /lg:bottom-\[var\(--grow,0px\)\]/);
  const src = readFileSync("src/components/ContactForm.jsx", "utf8");
  assert.match(src, /setProperty\("--grow"/);
});

test("contact form: SENT glides back to an empty form after 8s", () => {
  const src = readFileSync("src/components/ContactForm.jsx", "utf8");
  assert.match(src, /const SENT_FOR = 8000;/);
  assert.match(src, /setTimeout\(returnToForm, SENT_FOR\)/);
  assert.match(src, /setSubmitted\(false\); setErrors\(\{\}\)/); // no live errors on the fresh form
  const css = readdirSync("dist/_astro").filter((f) => f.endsWith(".css")).map((f) => readFileSync(`dist/_astro/${f}`, "utf8")).join("");
  assert.match(css, /form\[data-back\]\{animation:[^}]*cf-fade/);
  assert.match(css, /prefers-reduced-motion:\s*reduce\)[^@]*form\[data-back\]/);
});

test("/: community names link to their sites in a new tab; side captions leave the tab order", () => {
  const c = section(page("/"), 'id="communities"');
  for (const u of ["https://www.linkedin.com/company/cncp-mnl/", "https://stellarph.io", "https://www.facebook.com/ICPEP.SE.PUPManila", "https://community.tutorialsdojo.ai/community"])
    assert.match(c, new RegExp(`<h3[^>]*>\\s*<a[^>]*href="${u.replace(/[.?]/g, "\\$&")}"[^>]*target="_blank"[^>]*>[\\s\\S]*?\\(opens in a new tab\\)`), u);
  const css = readdirSync("dist/_astro").filter((f) => f.endsWith(".css")).map((f) => readFileSync(`dist/_astro/${f}`, "utf8")).join("");
  assert.match(css, /\.cm \.cs-slide:not\(\[data-focus\]\) \.cm-cap[^{]*\{[^}]*visibility:hidden/);
});

test("/: Work cards put the year on the title's line", () => {
  const w = section(page("/"), 'id="work"');
  const cards = w.split('class="cs-slide wk-card').slice(1);
  for (const c of cards) {
    const row = c.indexOf("wk-title"), h3 = c.indexOf("<h3"), year = c.indexOf("wk-year");
    assert.ok(row >= 0 && row < h3 && h3 < year, "title then year, inside one row");
    assert.ok(year < c.indexOf("</div>", h3), "the year closes the same row");
  }
});

test("/: Work logos light up like Expertise: one by one, also on touch, always lit with touch + reduced motion", () => {
  const w = section(page("/"), 'id="work"');
  const logos = w.match(/<li class="wk-logo[^>]*>/g) || [];
  assert.ok(logos.length > 0);
  for (const l of logos) assert.match(l, /--i:[0-9]+/);
  const css = readdirSync("dist/_astro").filter((f) => f.endsWith(".css")).map((f) => readFileSync(`dist/_astro/${f}`, "utf8")).join("");
  const wk = css.split("}").filter((r) => r.includes("wk-logo"));
  assert.ok(wk.some((r) => r.includes(":hover") && r.includes("calc(var(--i) * .12s)")), "hover: staggered");
  assert.ok(wk.some((r) => r.includes("[data-lit]") && r.includes("calc(var(--i) * .12s)")), "touch: lit by scroll, staggered");
  const rm = css.split("@media (hover:none) and (prefers-reduced-motion:reduce)").slice(1).map((b) => b.slice(0, b.indexOf("}}")));
  assert.ok(rm.some((b) => b.includes("wk-logo") && b.includes("color:var(--brand)")), "touch + reduced motion: Work logos always lit");
});

test("Cloudflare Web Analytics: beacon on every page, allowed by the CSP, named in the privacy policy", () => {
  for (const p of ["/", "/blog/", "/events/", "/privacy/"]) {
    const h = page(p);
    assert.equal(count(h, /static\.cloudflareinsights\.com\/beacon\.min\.js/g), 1, p);
    assert.match(h, /data-cf-beacon="\{&quot;token&quot;:&quot;[0-9a-f]{32}&quot;\}"/, p); // a real 32-hex site token, never the placeholder
  }
  const csp = page("/").match(/http-equiv="content-security-policy" content="([^"]+)"/i)[1];
  assert.match(csp, /script-src[^;]*https:\/\/static\.cloudflareinsights\.com/);
  assert.match(csp, /connect-src[^;]*https:\/\/cloudflareinsights\.com/);
  const priv = page("/privacy/");
  assert.match(priv, /Cloudflare Web Analytics/);
  assert.equal(priv.includes("runs no analytics"), false);
});
