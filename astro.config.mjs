import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const prepaint = readFileSync(new URL("./src/scripts/prepaint.js", import.meta.url), "utf8");
const prepaintHash = `sha256-${createHash("sha256").update(prepaint).digest("base64")}`;

export default defineConfig({
  site: "https://charlesterrenal.com",
  trailingSlash: "always",
  build: { inlineStylesheets: "never" },
  integrations: [react(), sitemap()],
  // Emitted as a <meta> CSP with hashes for Astro's inline island scripts.
  // public/_headers keeps only the directives a <meta> CSP can't express (frame-ancestors).
  // Turnstile: challenges.cloudflare.com; fonts: Google Fonts; contact form: n8n webhook; Cloudflare Web Analytics: beacon script + its report endpoint.
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data: blob:",
        "font-src 'self' https://fonts.gstatic.com",
        "connect-src 'self' https://n8n.charlesterrenal.com https://challenges.cloudflare.com https://cloudflareinsights.com",
        "frame-src https://challenges.cloudflare.com",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
      scriptDirective: {
        resources: ["'self'", "https://challenges.cloudflare.com", "https://static.cloudflareinsights.com"],
        // Inline pre-paint script (BaseLayout); Astro does not hash is:inline scripts.
        hashes: [prepaintHash],
      },
      // 'unsafe-inline' (styles only): Shiki uses style attributes.
      // It only takes effect while the page has no hashed inline <style>, hence build.inlineStylesheets: "never".
      styleDirective: { resources: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"] },
    },
  },
  markdown: {
    shikiConfig: {
      theme: "github-dark",
    },
  },
});
