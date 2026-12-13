"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { catalogue } from "@/content/site";
import styles from "./product-catalogue.module.css";

const ALL = "all";
const total = catalogue.reduce((sum, category) => sum + category.products.length, 0);

/**
 * Every product with its own photo, grouped by category. Chips filter to one category; "All"
 * shows each category under its own heading.
 */
export function ProductCatalogue() {
  const [selected, setSelected] = useState<string>(ALL);
  const topRef = useRef<HTMLDivElement>(null);

  const shown = selected === ALL ? catalogue : catalogue.filter((c) => c.id === selected);
  const count = shown.reduce((sum, category) => sum + category.products.length, 0);

  const scrollPending = useRef(false);

  const choose = (id: string) => {
    // If the list starts above the screen, bring its start back into view once the new
    // (usually shorter) list has rendered.
    const top = topRef.current;
    scrollPending.current = !!top && top.getBoundingClientRect().top < 0;
    setSelected(id);
  };

  useEffect(() => {
    if (!scrollPending.current) return;
    scrollPending.current = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    topRef.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }, [selected]);

  const chips = [
    { id: ALL, name: "All products", count: total },
    ...catalogue.map((c) => ({ id: c.id, name: c.name, count: c.products.length })),
  ];

  return (
    <div ref={topRef} className="mt-12 scroll-mt-16">
      <div className="sticky top-16 z-10 -mx-6 bg-white/90 px-6 py-3 backdrop-blur supports-[backdrop-filter]:bg-white/75">
        <div
          role="group"
          aria-label="Filter products by category"
          className={`${styles.chips} -mx-6 flex gap-2 overflow-x-auto px-6 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0`}
        >
          {chips.map((chip) => {
            const active = chip.id === selected;
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={active}
                onClick={() => choose(chip.id)}
                className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  active
                    ? "border-ink bg-ink text-white"
                    : "border-ink/15 bg-white text-ink/80 hover:border-ink/40 hover:text-ink"
                }`}
              >
                {chip.name}
                <span
                  className={`rounded-full px-1.5 text-xs tabular-nums ${
                    active ? "bg-white/15 text-white" : "bg-ink/5 text-ink/60"
                  }`}
                >
                  {chip.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <p className="sr-only" role="status">
        {`Showing ${count} products`}
      </p>

      <div key={selected} className="mt-8 space-y-16">
        {shown.map((category) => (
          <section key={category.id} aria-labelledby={`cat-${category.id}`}>
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b border-ink/10 pb-4">
              <div>
                <h3 id={`cat-${category.id}`} className="font-display text-2xl text-ink md:text-3xl">
                  {category.name}
                  <span className="ml-3 align-middle font-sans text-sm text-ink/50">
                    {category.products.length} products
                  </span>
                </h3>
                <p className="mt-1.5 text-sm text-ink/65">{category.blurb}</p>
              </div>
              {category.tour && (
                <a
                  href={category.tour.href}
                  className="group inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-ink"
                >
                  {category.tour.label}
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
                    →
                  </span>
                </a>
              )}
            </div>

            <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {category.products.map((product, k) => (
                <li
                  key={product.id}
                  className={`${styles.card} group flex flex-col`}
                  style={{ "--k": Math.min(k, 12) } as CSSProperties}
                >
                  <div className={`${styles.stage} relative aspect-[4/5] overflow-hidden rounded-2xl`}>
                    <Image
                      src={product.image.src}
                      alt={`AMK ${product.name}${product.size ? `, ${product.size}` : ""}`}
                      fill
                      sizes="(min-width: 1024px) 260px, (min-width: 640px) 31vw, 46vw"
                      className={`${styles.product} object-contain`}
                    />
                  </div>
                  <div className="px-1 pt-3">
                    <h4 className="font-display text-base leading-snug text-ink sm:text-lg">
                      {product.name}
                    </h4>
                    {(product.note || product.size) && (
                      <p className="mt-0.5 text-xs text-ink/60 sm:text-sm">
                        {[product.note, product.size].filter(Boolean).join(" · ")}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
