"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { company, navigation } from "@/content/site";

/** Section links shown in the centre; Contact has its own button on the right. */
const centreLinks = navigation.filter((link) => link.href !== "#contact");

/**
 * Fixed header for the single-page site; links scroll to sections on the same page.
 * Three balanced columns on desktop: logo | section links (centred) | contact button,
 * aligned to the same page width as the sections below.
 */
export function SiteHeader() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-ink/5 bg-paper/90 backdrop-blur-md">
      <nav
        aria-label="Main"
        className="mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto] items-center px-6 md:grid-cols-[1fr_auto_1fr]"
      >
        <a
          href="#story"
          aria-label="AMK, back to top"
          className="-ml-1.5 justify-self-start rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {/* SVG is served as-is (Next.js skips optimisation for .svg), so its shine animation plays. */}
          <Image
            src={company.logoAnimated.src}
            alt="AMK, since 1989"
            width={company.logoAnimated.width}
            height={company.logoAnimated.height}
            preload
            className="h-[3.25rem] w-auto"
          />
        </a>

        <ul className="hidden items-center gap-1 rounded-full border border-ink/10 bg-white/60 p-1 text-sm md:flex">
          {centreLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="block rounded-full px-4 py-1.5 text-ink/80 transition-colors hover:bg-ink hover:text-paper lg:px-5"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex justify-self-end">
          <a
            href="#contact"
            className="hidden rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-accent md:block"
          >
            Contact us
          </a>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
            className="rounded-full border border-ink/10 bg-white/60 px-4 py-2 text-sm font-medium text-ink md:hidden"
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </nav>

      <div
        id="mobile-menu"
        hidden={!open}
        className="mx-4 mb-3 rounded-3xl border border-ink/10 bg-paper/95 p-2 shadow-lg md:hidden"
      >
        <ul>
          {navigation.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={() => setOpen(false)}
                className="block rounded-2xl px-5 py-3 text-ink hover:bg-ink/5"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
