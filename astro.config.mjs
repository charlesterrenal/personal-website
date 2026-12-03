import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://charlesterrenal.com",
  trailingSlash: "always",
  build: { inlineStylesheets: "never" },
  integrations: [react(), sitemap()],
  // Emitted as a <meta> CSP with hashes for Astro's inline island scripts.
  // nginx.conf keeps only the directives a <meta> CSP can't express (frame-ancestors).
  // Turnstile: challenges.cloudflare.com; fonts: Google Fonts; contact form: n8n webhook.
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data: blob:",
        "font-src 'self' https://fonts.gstatic.com",
        "connect-src 'self' https://n8n.charlesterrenal.com https://challenges.cloudflare.com",
        "frame-src https://challenges.cloudflare.com",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
      scriptDirective: { resources: ["'self'", "https://challenges.cloudflare.com"] },
      // 'unsafe-inline' (styles only): react-zoom-pan-pinch injects a <style> tag and Shiki uses style attributes.
      // It only takes effect while the page has no hashed inline <style>, hence build.inlineStylesheets: "never".
      styleDirective: { resources: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"] },
    },
  },
  markdown: {
    shikiConfig: {
      themes: { light: "github-light", dark: "github-dark" },
    },
  },
});
