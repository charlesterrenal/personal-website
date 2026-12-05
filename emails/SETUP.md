# Contact emails: setup checklist

The two email templates in this folder are pasted into the n8n contact workflow. Both emails send from `contact@charlesterrenal.com` through Resend. Mail *to* `contact@` stays on Porkbun forwarding: do **not** enable Cloudflare Email Routing.

Do the steps in order. Steps 1-7 can run now. Step 8 waits until `charlesterrenal.com` serves the new site (DEPLOYMENT.md step 7). Step 9 can run any time after step 2.

**Before step 5:** the C mark image must be live. The templates load it from the Worker's `*.workers.dev` URL, and the Worker serves only what is on `main`. So `public/images/email/c-mark.png` must be merged and deployed first. Open `https://<worker>.workers.dev/images/email/c-mark.png` in a browser and check that it shows the C. Also check that the `src` in both `.html` files is the real Worker host, not the `WORKERS-SUBDOMAIN` placeholder.

To look at the templates with sample values: `npm run emails:preview`, then open `emails/preview/auto-reply.html` and `emails/preview/notification.html`.

## 1. Resend domain

Sign up at <https://resend.com>. Domains, Add domain, `charlesterrenal.com`. Choose the automatic setup ("Sign in to Cloudflare"). It adds the `send.` MX and SPF records and the `resend._domainkey` DKIM record. Wait until the domain shows **Verified**.

Check: Cloudflare DNS, the root `charlesterrenal.com` MX records are still `fwd1.porkbun.com` and `fwd2.porkbun.com`. The root SPF TXT is unchanged.

## 2. Resend API keys

API Keys, Create. Make two keys, both with permission **Sending access** and domain `charlesterrenal.com` only:

- `n8n contact form`
- `gmail send-as`

Copy each key when it is shown (Resend shows it once). Two keys mean you can revoke either one alone.

## 3. n8n SMTP credential

Credentials, Add, SMTP. Name it `Resend SMTP`.

- Host: `smtp.resend.com`
- Port: `465`
- SSL/TLS: on
- User: `resend`
- Password: the `n8n contact form` key

## 4. `Valid?` node: accept old and new categories

In the inquiry-type check, the allowed list becomes all seven, so visitors on the old site and the new site both get through:

```
['General Inquiry','Project Request','Consulting','Project or collaboration','Speaking or community','Work or hiring','Something else']
```

## 5. `Email to Self` node (notification)

For every field below that contains `{{ ... }}`, and for HTML and Text, switch the field to **Expression** first (the Fixed / Expression toggle above it), then paste. In Fixed mode the emails arrive with raw `{{ $('Clean input')... }}` text.

- Credential: `Resend SMTP`
- From Email (Expression): `"{{ $('Clean input').item.json.name.replace(/["<>\\\r\n]/g, '') }} via charlesterrenal.com" <contact@charlesterrenal.com>` (the sender's name, so each message stands out in the inbox; the replace drops characters that would break the From header)
- To Email: `charleichaz@gmail.com`
- Subject (Expression): `{{ $('Clean input').item.json.inquiryType }} from {{ $('Clean input').item.json.name }}`
- Email Format: **Both**
- HTML (Expression): the whole of `emails/notification.html`
- Text (Expression): the whole of `emails/notification.txt`
- Options, Add option, Reply To (Expression): `{{ $('Clean input').item.json.email }}`

## 6. `Email to Client` node (auto-reply)

- Credential: `Resend SMTP`
- From Email: `Charles Vincent Terrenal <contact@charlesterrenal.com>`
- To Email: unchanged (the sender's email)
- Subject: `Got your message`
- Email Format: **Both**
- HTML (Expression): the whole of `emails/auto-reply.html`
- Text (Expression): the whole of `emails/auto-reply.txt`

Save and activate the workflow.

## 7. Test with the live form

Send one message from the live (old) site with an old category, to an address you can read. Check:

- Both emails arrive. Look at them in Gmail on the web and on your phone, in light and dark mode.
- The C mark shows. With images off, a "C" shows instead.
- On the notification, Reply writes to the sender's address, not to you.
- Show original (Gmail, three dots): `DKIM: 'PASS' with domain charlesterrenal.com` and SPF pass.

## 8. After the domain moves (DEPLOYMENT.md step 7)

Not after the `*.workers.dev` deploy: until the domain moves, `charlesterrenal.com` still serves the old site with the old categories, and trimming early rejects every real visitor. Once `charlesterrenal.com` shows the new site, send one message from it with a new category, for example `Speaking or community`. When both emails arrive, trim the `Valid?` list to the new four:

```
['Project or collaboration','Speaking or community','Work or hiring','Something else']
```

## 9. Gmail: send mail as `contact@`

Gmail, Settings, See all settings, Accounts and Import, Send mail as, Add another email address.

- Name: `Charles Vincent Terrenal`. Email: `contact@charlesterrenal.com`. Leave "Treat as an alias" ticked.
- SMTP server: `smtp.resend.com`, port `465`, secured connection using SSL
- Username: `resend`. Password: the `gmail send-as` key

Gmail sends a confirmation code to `contact@`. It arrives in this inbox through Porkbun forwarding. Enter it. Optional: make the address the default "from". Then reply once from it and check the recipient sees `contact@charlesterrenal.com`.

Free Resend plan: 100 emails a day, 3,000 a month. Replies sent through the Gmail alias count too.
