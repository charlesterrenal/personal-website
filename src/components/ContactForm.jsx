import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { Turnstile } from "@marsidev/react-turnstile";

const inquiryOptions = ["Project or collaboration", "Speaking or community", "Work or hiring", "Something else"];
const empty = { name: "", email: "", inquiryType: "", message: "" };

const inputClass = (invalid) =>
  `block w-full rounded-none border bg-bg px-4 py-3 text-base text-text transition-colors placeholder:text-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-text md:text-lg ${invalid ? "border-accent-text" : "border-border hover:border-muted"}`;

const SENT_FOR = 8000; // ms the confirmation stays before the empty form glides back (user pick)
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const validate = (v) => {
  const e = {};
  if (!v.name.trim()) e.name = "Enter your name.";
  if (!v.email.trim()) e.email = "Enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) e.email = "Enter a full email address.";
  if (!v.inquiryType) e.inquiryType = "Choose what this is about.";
  if (!v.message.trim()) e.message = "Write a message.";
  return e;
};

function Field({ id, label, error, children }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="t-small text-muted">{label}</label>
      {children}
      {error && (
        <p id={`${id}-error`} className="t-small flex items-center gap-2 text-accent-text">
          <span aria-hidden="true" className="size-2 shrink-0 bg-accent-text" />
          {error}
        </p>
      )}
    </div>
  );
}

const ContactForm = () => {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false); // after the first submit, validate live
  // idle | sending | leaving | sent | returning | back | error
  // leaving = the form fading out (150ms); returning = the confirmation fading out after SENT_FOR; back = the form gliding in
  const [status, setStatus] = useState("idle");
  const [errShown, setErrShown] = useState(false); // the error box stays mounted once shown, so it can close smoothly
  const [sentTo, setSentTo] = useState(null);
  const [cfToken, setCfToken] = useState(null);
  const [ready, setReady] = useState(false); // a submit before hydration would GET the form into the URL
  const turnstileRef = useRef(null);
  const sentRef = useRef(null);
  const stageRef = useRef(null);
  const formRef = useRef(null);
  const messageRef = useRef(null);

  useEffect(() => setReady(true), []);
  // desktop: the Contact photo spans the section's height, so a dragged-taller message box would stretch and zoom it.
  // --grow (the box's height past its natural size) lifts the photo's bottom by the same amount (Contact.astro)
  useEffect(() => {
    const box = messageRef.current, section = box?.closest("section");
    if (!box || !section) return;
    const natural = box.offsetHeight; // mounted without a dragged height
    const ro = new ResizeObserver(() => section.style.setProperty("--grow", `${Math.max(0, box.offsetHeight - natural)}px`));
    ro.observe(box);
    return () => { ro.disconnect(); section.style.removeProperty("--grow"); };
  }, [status === "sent" || status === "returning"]); // the form unmounts while the confirmation shows
  // the stage's content swaps (form -> confirmation on success, back after SENT_FOR): glide the locked height to the new content's
  useLayoutEffect(() => {
    if (status !== "sent" && status !== "back") return;
    const stage = stageRef.current, el = status === "sent" ? sentRef.current : formRef.current;
    const timers = [];
    if (status === "sent") el.focus({ preventScroll: !!stage.style.height });
    if (stage.style.height) { // reduced motion never locks it: instant swap
      stage.style.height = `${el.offsetHeight}px`;
      timers.push(setTimeout(() => {
        stage.style.height = ""; // back to auto, so a resize can't leave a stale height
        if (status === "sent") el.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }, 320));
    }
    if (status === "sent") timers.push(setTimeout(returnToForm, SENT_FOR));
    else timers.push(setTimeout(() => setStatus("idle"), 320));
    return () => timers.forEach(clearTimeout);
  }, [status]);

  const returnToForm = () => {
    const hadFocus = sentRef.current?.contains(document.activeElement);
    const show = () => {
      setSubmitted(false); setErrors({}); // a fresh form: no live validation until the next submit
      setStatus(reduceMotion() ? "idle" : "back");
      if (hadFocus) requestAnimationFrame(() => formRef.current?.focus({ preventScroll: true })); // focus stays in the section, not on <body>
    };
    if (reduceMotion()) return show();
    stageRef.current.style.height = `${stageRef.current.offsetHeight}px`;
    setStatus("returning");
    setTimeout(show, 150);
  };

  const handleChange = (e) => {
    const next = { ...values, [e.target.name]: e.target.value };
    setValues(next);
    if (submitted) setErrors(validate(next));
  };

  // Turnstile tokens are single-use; get a fresh one so a retry can pass verification
  const resetTurnstile = () => {
    setCfToken(null);
    turnstileRef.current?.reset();
  };

  const fail = () => {
    setErrShown(true);
    setStatus("error");
    resetTurnstile();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    const found = validate(values);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) return document.getElementById(first)?.focus();
    setStatus("sending");

    try {
      // the invisible widget may not have finished (or was just reset after a failure): wait for it; a timeout lands in the failed box
      const token = cfToken ?? (await turnstileRef.current?.getResponsePromise(10000));
      // id and submission time are set server-side in n8n
      const submissionData = { ...values, cfToken: token };
      const res = await fetch("https://n8n.charlesterrenal.com/webhook/61f81cd1-66f0-4c2a-903c-a7d3842a14d7", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submissionData),
        // without a limit, a stalled n8n leaves the button busy until Cloudflare gives up (~100s)
        signal: AbortSignal.timeout(15000),
      });
      if (res.ok) {
        setSentTo({ name: values.name.trim(), email: values.email.trim() });
        setCfToken(null); // single-use token
        const done = () => { setValues(empty); setStatus("sent"); };
        if (reduceMotion()) return done();
        const stage = stageRef.current;
        stage.style.height = `${stage.offsetHeight}px`; // locked until the confirmation is in (see the layout effect)
        setStatus("leaving");
        setTimeout(done, 150);
      } else fail();
    } catch {
      fail();
    }
  };

  const sending = status === "sending";
  const busy = sending || status === "leaving"; // the button stays "Sending…" through the fade, so it never flips back
  const props = (id) => ({
    id,
    name: id,
    value: values[id],
    onChange: handleChange,
    "aria-invalid": errors[id] ? "true" : undefined,
    "aria-describedby": errors[id] ? `${id}-error` : undefined,
  });

  return (
    <div>
      <p aria-live="polite" className="sr-only">
        {sending && "Sending…"}
        {status === "error" && "That didn't send."}
      </p>

      <div ref={stageRef} data-cf-stage>
      {status === "sent" || status === "returning" ? (
        <div ref={sentRef} tabIndex={-1} data-leaving={status === "returning" ? "" : undefined} className="flex flex-col gap-2.5 focus:outline-none">
          {/* sized like the Contact email, not a section title; rises like one, square snaps in (global.css, cf-) */}
          <p data-cf-title className="font-display text-[28px] font-black uppercase leading-none tracking-[-0.01em] md:text-[48px] lg:text-[clamp(34px,3.333vw,48px)]">
            Sent<span className="sh-square" aria-hidden="true" />
          </p>
          <p data-cf-thanks className="t-body break-words text-muted">Thanks, {sentTo.name}. I'll reply to {sentTo.email}.</p>
        </div>
      ) : (
        <form ref={formRef} tabIndex={-1} onSubmit={handleSubmit} noValidate aria-busy={busy} data-leaving={status === "leaving" ? "" : undefined} data-back={status === "back" ? "" : undefined} className="flex flex-col gap-3.5 focus:outline-none">
          <div className="grid gap-3.5 md:grid-cols-2 md:gap-5">
            <Field id="name" label="Full name" error={errors.name}>
              <input {...props("name")} type="text" maxLength={100} autoComplete="name" placeholder="Juan dela Cruz" required className={inputClass(errors.name)} />
            </Field>
            <Field id="email" label="Email" error={errors.email}>
              <input {...props("email")} type="email" autoComplete="email" placeholder="you@example.com" required className={inputClass(errors.email)} />
            </Field>
          </div>

          <Field id="inquiryType" label="What's this about?" error={errors.inquiryType}>
            <div className="relative">
              <select {...props("inquiryType")} required className={`${inputClass(errors.inquiryType)} appearance-none pr-12 ${values.inquiryType ? "" : "text-muted"}`}>
                <option value="" disabled>Select…</option>
                {inquiryOptions.map((o) => <option key={o} value={o} className="bg-bg text-text">{o}</option>)}
              </select>
              <svg aria-hidden="true" viewBox="0 0 20 20" className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-text" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 8l5 5 5-5" /></svg>
            </div>
          </Field>

          <Field id="message" label="Message" error={errors.message}>
            <textarea ref={messageRef} {...props("message")} rows={4} maxLength={5000} placeholder="What would you like to talk about?" required className={`${inputClass(errors.message)} min-h-[120px] resize-y`} />
          </Field>

          {errShown && (
            <div data-cf-err data-open={status === "error" ? "" : undefined}>
              <div className="overflow-hidden">
                <div className="flex flex-col gap-1.5 border border-accent-text px-5 py-4">
                  <p className="text-lg font-medium">That didn't send.</p>
                  <p className="t-small">Try again, or email <a href="mailto:contact@charlesterrenal.com" className="underline">contact@charlesterrenal.com</a>.</p>
                </div>
              </div>
            </div>
          )}

          <Turnstile
            ref={turnstileRef}
            siteKey="0x4AAAAAAD7QAbgaqffQNNkX"
            onSuccess={(token) => setCfToken(token)}
            onError={() => setCfToken(null)}
            onExpire={() => setCfToken(null)}
            options={{ size: "invisible", theme: "dark" }}
          />

          <div className="pt-2">
            <button
              type="submit"
              disabled={busy || !ready}
              data-sending={busy ? "" : undefined}
              className="flex min-h-[60px] w-full items-center justify-between gap-3 bg-accent-text py-[18px] pl-7 pr-6 text-lg text-bg transition-colors hover:bg-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-text disabled:cursor-default disabled:hover:bg-accent-text md:w-auto md:justify-start"
            >
              {busy ? "Sending…" : "Send message"}
              {/* both mounted: while sending the arrow slides out and the square ticks in its place */}
              <span aria-hidden="true" data-cf-icon className="relative size-5 shrink-0">
                <svg viewBox="0 0 20 20" className="absolute inset-0 size-5" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 10h14M11 4l6 6-6 6" /></svg>
                <span data-cf-sq className="absolute left-[5px] top-[5px] size-2.5 bg-bg" />
              </span>
            </button>
          </div>
        </form>
      )}
      </div>
    </div>
  );
};

export default ContactForm;
