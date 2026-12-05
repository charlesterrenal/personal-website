import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (f) => readFileSync(`emails/${f}`, "utf8");
const html = { "auto-reply": read("auto-reply.html"), notification: read("notification.html") };
const txt = { "auto-reply": read("auto-reply.txt"), notification: read("notification.txt") };

for (const [name, h] of Object.entries(html)) {
  test(`${name}.html: no CSS email clients strip or mangle`, () => {
    for (const bad of [/<style/i, /@import/i, /border-radius/i, /box-shadow/i, /display:\s*(flex|grid)/i]) assert.doesNotMatch(h, bad);
  });
  test(`${name}.html: dark color-scheme metas`, () => {
    assert.match(h, /<meta name="color-scheme" content="dark">/);
    assert.match(h, /<meta name="supported-color-schemes" content="dark">/);
  });
  test(`${name}.html: only escaped or server-made fields in expressions`, () => {
    const exprs = [...h.matchAll(/\{\{([\s\S]*?)\}\}/g)].map((m) => m[1]);
    assert.ok(exprs.length > 0);
    for (const e of exprs) {
      const refs = [...e.matchAll(/\$\('Clean input'\)\.item\.json\.(\w+)/g)].map((m) => m[1]);
      assert.ok(refs.length > 0, e);
      for (const r of refs) assert.ok(["nameHtml", "emailHtml", "messageHtml", "inquiryType", "id", "submittedDate", "submittedTime"].includes(r), e);
    }
  });
  test(`${name}.html: no middle-dot joins`, () => assert.equal(h.includes("·"), false));
  test(`${name}.html: C mark image has alt and an https src`, () => {
    const img = h.match(/<img[^>]*>/g) || [];
    assert.equal(img.length, 1);
    assert.match(img[0], /alt="C"/);
    assert.match(img[0], /src="https:\/\/(personal-website\.charleichaz\.workers\.dev|charlesterrenal\.com)\/images\/email\/c-mark\.png"/); // real host, never a placeholder
  });
}

test("auto-reply never echoes the sender's message", () => {
  assert.doesNotMatch(html["auto-reply"], /messageHtml|\.message\b/);
  assert.doesNotMatch(txt["auto-reply"], /messageHtml|\.message\b/);
});
test("auto-reply: exact copy and a first name that survives extra spaces", () => {
  const h = html["auto-reply"];
  for (const line of ["Your message reached me.", "I read every message myself and will reply from this address within a few days. If it's urgent, just reply to this email.", "Charles Vincent Terrenal", "I make things happen.", "charlesterrenal.com", "You're getting this because this address was entered in the contact form on charlesterrenal.com. If that wasn't you, ignore this email."])
    assert.ok(h.replace(/<[^>]+>/g, "").includes(line), line); // tags stripped: domains are muted links so Gmail does not auto-link them blue
  assert.doesNotMatch(h, /on charlesterrenal\.com\./); // a bare domain gets Gmail's blue auto-link
  assert.match(h, />Charles<\/td>/);
  assert.match(h, /THANKS, \{\{ \$\('Clean input'\)\.item\.json\.nameHtml\.trim\(\)\.split\(\/\\s\+\/\)\[0\] \}\}/);
  assert.match(h, /text-transform:uppercase/);
});
test("notification: message keeps line breaks; footer lines exact", () => {
  const h = html.notification;
  assert.match(h, /white-space:pre-wrap[^>]*>\{\{ \$\('Clean input'\)\.item\.json\.messageHtml \}\}/);
  assert.ok(h.includes("Sent {{ $('Clean input').item.json.submittedDate }}, {{ $('Clean input').item.json.submittedTime }} (Manila)"));
  assert.ok(h.includes("Saved to the contact sheet, row #{{ $('Clean input').item.json.id }}"));
  assert.ok(h.includes("Press Reply to answer {{ $('Clean input').item.json.nameHtml }}."));
  assert.match(h, /href="mailto:\{\{ \$\('Clean input'\)\.item\.json\.emailHtml \}\}"/);
});
for (const [name, t] of Object.entries(txt)) test(`${name}.txt: plain text, no markup`, () => assert.equal(t.includes("<"), false));
for (const [name, h] of Object.entries(html)) test(`${name}.html: white page, square #111 card at most 600 wide`, () => {
  assert.match(h, /<body[^>]*bgcolor="#FFFFFF"/);
  assert.match(h, /<table[^>]*width="600"[^>]*bgcolor="#111111"[^>]*max-width:600px/);
});
