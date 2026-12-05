// Fills the n8n expressions with sample values so the templates open in a browser: npm run emails:preview
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const raw = {
  name: "Juan dela Cruz",
  email: "juan@example.com",
  message: "Hi Charles, I'd like to talk about a homelab build for our small office. Could we set up a call next week?\n\nWe have three sites and a mix of Cisco and Fortinet gear.",
  inquiryType: "Project or collaboration",
  id: "5532",
  submittedDate: "December 5, 2026",
  submittedTime: "3:30 PM",
};
const json = { ...raw, nameHtml: esc(raw.name), emailHtml: esc(raw.email), messageHtml: esc(raw.message) };
const $ = () => ({ item: { json } }); // n8n's $('Clean input') stand-in

const dir = new URL("./preview/", import.meta.url);
mkdirSync(dir, { recursive: true });
for (const name of ["auto-reply", "notification"]) {
  const src = readFileSync(new URL(`./${name}.html`, import.meta.url), "utf8");
  writeFileSync(new URL(`${name}.html`, dir), src.replace(/\{\{([\s\S]*?)\}\}/g, (_, e) => new Function("$", `return (${e});`)($))
    .replace(/https:\/\/[^"]+(\/images\/email\/c-mark\.png)/, "../../public$1")); // local mark, the live host may not exist yet
}
console.log("wrote emails/preview/auto-reply.html and emails/preview/notification.html");
