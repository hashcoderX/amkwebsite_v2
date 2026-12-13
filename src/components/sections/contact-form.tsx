"use client";

import { useState, type FormEvent } from "react";

const field =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-ink placeholder:text-ink/40 " +
  "outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20";

/**
 * Enquiry form. The site has no mail server, so sending opens the visitor's email app with
 * the enquiry filled in and addressed to AMK. Swap `onSubmit` for an API call when a backend
 * or form service is added.
 *
 * Nothing is sent to this site, so bots cannot use the form to spam or attack it. Fields are
 * length-limited so the email link stays within what mail apps accept. A server endpoint added
 * later must validate input again on the server and add bot protection (see SECURITY.md).
 */
export function ContactForm({ to }: { to: string }) {
  const [opened, setOpened] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (key: string) => String(data.get(key) ?? "").trim();
    const name = value("name");
    const country = value("country");
    const subject = `Export enquiry from ${name}${country ? ` (${country})` : ""}`;
    const body = [
      value("message"),
      "",
      "—",
      `Name: ${name}`,
      `Email: ${value("email")}`,
      `Phone: ${value("phone") || "not given"}`,
      `Country: ${country || "not given"}`,
    ].join("\n");
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <label className="grid gap-1.5 text-sm font-medium text-ink/80">
        Your name
        <input name="name" required maxLength={100} autoComplete="name" className={field} />
      </label>
      <label className="grid gap-1.5 text-sm font-medium text-ink/80">
        Email
        <input name="email" type="email" required maxLength={254} autoComplete="email" className={field} />
      </label>
      <label className="grid gap-1.5 text-sm font-medium text-ink/80">
        <span>
          Phone number <span className="font-normal text-ink/50">(optional)</span>
        </span>
        <input name="phone" type="tel" maxLength={30} autoComplete="tel" className={field} />
      </label>
      <label className="grid gap-1.5 text-sm font-medium text-ink/80">
        Country
        <input name="country" required maxLength={60} autoComplete="country-name" className={field} />
      </label>
      <label className="grid gap-1.5 text-sm font-medium text-ink/80 sm:col-span-2">
        Message
        <textarea
          name="message"
          required
          maxLength={3000}
          rows={5}
          placeholder="Products, quantities, packaging, destination port…"
          className={`${field} resize-y`}
        />
      </label>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button
          type="submit"
          className="rounded-full bg-ink px-7 py-3 text-sm font-medium text-paper transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Send enquiry
        </button>
        <p className="text-sm text-ink/60" aria-live="polite">
          {opened
            ? `Your email app should now be open with the enquiry. If not, write to ${to}.`
            : "Opens your email app with the enquiry ready to send."}
        </p>
      </div>
    </form>
  );
}
