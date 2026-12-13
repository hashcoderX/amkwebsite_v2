"use client";

import Image from "next/image";
import { useEffect, useRef, type ComponentType, type CSSProperties } from "react";
import { riceCollection, spiceCollection } from "@/content/site";
import { RiceField } from "./RiceField";
import { SpiceScene } from "./SpiceScene";
import styles from "./product-tour.module.css";

type TourItem = {
  id: string;
  name: string;
  short: string;
  /** Small line above the name, e.g. "White rice · 1 kg (2.2 lb)". */
  label: string;
  description: string;
  alt: string;
  image: { src: string; width: number; height: number };
  tone: string;
};

type Chapter = {
  /** Also the id of an anchor that scrolls to the chapter's first product. */
  id: string;
  kicker: string;
  title: string;
  origin: string;
  /** Label of the chapter's dot navigation. */
  navLabel: string;
  /** Colour of the small labels and the current dot. */
  accent: string;
  Scene: ComponentType;
  items: TourItem[];
};

const chapters: Chapter[] = [
  {
    id: "rice",
    kicker: riceCollection.kicker,
    title: riceCollection.title,
    origin: riceCollection.origin,
    navLabel: "Rice varieties",
    accent: "#9a4a16",
    Scene: RiceField,
    items: riceCollection.varieties.map((v) => ({
      id: v.id,
      name: v.name,
      short: v.short,
      label: `${v.kind} · ${riceCollection.weight}`,
      description: v.description,
      alt: `AMK ${v.name}, 1 kg pouch`,
      image: v.image,
      tone: v.tone,
    })),
  },
  {
    id: "spices",
    kicker: spiceCollection.kicker,
    title: spiceCollection.title,
    origin: spiceCollection.origin,
    navLabel: "Spices",
    accent: "#a3241b",
    Scene: SpiceScene,
    items: spiceCollection.products.map((p) => ({
      id: p.id,
      name: p.name,
      short: p.short,
      label: `${p.kind} · ${p.weight}`,
      description: p.description,
      alt: `AMK ${p.name}, ${p.weight.split(" (")[0]} pouch`,
      image: p.image,
      tone: p.tone,
    })),
  },
];

/** Every product in tour order, with its chapter. */
const slides = chapters.flatMap((chapter, c) =>
  chapter.items.map((item, k) => ({ ...item, chapter: c, inChapter: k })),
);
const COUNT = slides.length;
/** Index of each chapter's first product. */
const STARTS = chapters.map((_, c) => slides.findIndex((slide) => slide.chapter === c));

/** Scroll, in viewport heights, spent on each step from one product to the next. */
const SCROLL_PER_SLIDE = 0.75;
/** Scroll for the step into a new collection, which also opens up that collection's scene. */
const SCROLL_PER_CHAPTER = 1.4;
/** Share of each step during which the product holds still before moving on (split at both ends). */
const HOLD = 0.36;
/** Easing towards the scroll position per 60 fps frame (1 = locked to the scrollbar). */
const SMOOTHING = 0.16;

/** STEPS[k]: scroll from product k to k + 1. OFFSETS[i]: scroll at which product i is held. */
const STEPS = Array.from({ length: COUNT - 1 }, (_, k) =>
  STARTS.includes(k + 1) ? SCROLL_PER_CHAPTER : SCROLL_PER_SLIDE,
);
const OFFSETS = STEPS.reduce<number[]>((acc, step) => [...acc, acc[acc.length - 1] + step], [0]);
const LENGTH = OFFSETS[COUNT - 1];

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

function hexToRgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

const TONES = slides.map((slide) => hexToRgb(slide.tone));

/** Slide position (0 … COUNT − 1) for a scroll progress (0 … 1), with a hold at each product. */
function slideForProgress(progress: number) {
  const at = progress * LENGTH;
  let k = 0;
  while (k < COUNT - 2 && at >= OFFSETS[k + 1]) k++;
  return k + smoothstep(HOLD / 2, 1 - HOLD / 2, (at - OFFSETS[k]) / STEPS[k]);
}

/** How far chapter `c`'s scene has opened (0 … 1) at slide position `s`. */
const reveal = (s: number, c: number) => clamp(s - (STARTS[c] - 1), 0, 1);

/**
 * Pinned product tour: the rice pouches, then the spice pouches. Scrolling moves through the
 * products: each pouch slides in, holds, then hands over to the next, while the background
 * scene, pouch, headline and description move at different depths and the background tint
 * follows the product. Between the collections, the spice scene opens out over the rice
 * field in a widening circle and the heading, dots and accent colour switch over.
 *
 * Written as CSS variables (--s, --tone, --c1, --mx, --my), so scrolling causes no React
 * re-renders.
 */
export function ProductTour() {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);

  // Scroll → slide position, tint, scene reveal, active slide and chapter.
  useEffect(() => {
    const section = sectionRef.current;
    const sticky = stickyRef.current;
    if (!section || !sticky) return;
    const slideEls = Array.from(section.querySelectorAll<HTMLElement>("[data-slide]"));
    const dots = Array.from(section.querySelectorAll<HTMLElement>("[data-dot]"));
    const scenes = Array.from(section.querySelectorAll<HTMLElement>("[data-scene]"));
    const heads = Array.from(section.querySelectorAll<HTMLElement>("[data-head]"));
    const dotGroups = Array.from(section.querySelectorAll<HTMLElement>("[data-dots]"));
    const counter = section.querySelector<HTMLElement>("[data-counter]");
    const counterTotal = section.querySelector<HTMLElement>("[data-counter-total]");
    const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);

    let distance = 1;
    let current = Number.NaN;
    let active = -1;
    let activeChapter = -1;
    let rafId = 0;
    let lastTimestamp = 0;
    let near = false;

    const measure = () => {
      distance = Math.max(1, section.offsetHeight - sticky.offsetHeight);
    };

    const write = (s: number) => {
      section.style.setProperty("--s", s.toFixed(4));
      const from = Math.floor(s);
      const to = Math.min(COUNT - 1, from + 1);
      const t = s - from;
      const tone = TONES[from].map((c, i) => Math.round(c + (TONES[to][i] - c) * t));
      section.style.setProperty("--tone", tone.join(" "));

      // Each later scene opens over the one before; a scene that is fully covered, or not
      // yet opened, is hidden, which also pauses its animations.
      const opened = chapters.map((_, c) => (c === 0 ? 1 : reveal(s, c)));
      opened.forEach((value, c) => {
        if (c > 0) section.style.setProperty(`--c${c}`, value.toFixed(4));
        const covered = c + 1 < chapters.length && opened[c + 1] >= 1;
        scenes[c]?.toggleAttribute("data-hidden", value <= 0 || covered);
        scenes[c]?.toggleAttribute("data-open", value >= 1);
      });

      const nowActive = Math.round(s);
      if (nowActive === active) return;
      active = nowActive;
      slideEls.forEach((slide, i) => {
        slide.inert = i !== active;
        slide.toggleAttribute("data-active", i === active);
      });
      dots.forEach((dot, i) => {
        if (i === active) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
      const { chapter, inChapter } = slides[active];
      if (counter) counter.textContent = String(inChapter + 1).padStart(2, "0");
      if (chapter !== activeChapter) {
        activeChapter = chapter;
        section.dataset.chapter = chapters[chapter].id;
        heads.forEach((head, c) => head.toggleAttribute("data-active", c === chapter));
        dotGroups.forEach((group, c) => {
          group.inert = c !== chapter;
          group.toggleAttribute("data-active", c === chapter);
        });
        if (counterTotal) {
          counterTotal.textContent = String(chapters[chapter].items.length).padStart(2, "0");
        }
      }
    };

    const tick = (timestamp: number) => {
      rafId = 0;
      const progress = clamp(-section.getBoundingClientRect().top / distance, 0, 1);
      const target = slideForProgress(progress);
      const dt = lastTimestamp ? Math.min(timestamp - lastTimestamp, 100) : 16.667;
      lastTimestamp = timestamp;
      if (Number.isNaN(current) || reducedMotion.matches) {
        current = target;
      } else {
        const k = 1 - Math.pow(1 - SMOOTHING, dt / 16.667);
        current += (target - current) * k;
        if (Math.abs(target - current) < 5e-4) current = target;
      }
      write(current);
      if (current === target) {
        lastTimestamp = 0;
        return; // settled: idle until the next scroll or resize
      }
      rafId = requestAnimationFrame(tick);
    };

    const kick = () => {
      if (near && !rafId) rafId = requestAnimationFrame(tick);
    };

    const intersection = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        // The scenes only animate while the section is near the screen.
        section.toggleAttribute("data-playing", near);
        kick();
      },
      { rootMargin: "50% 0px" },
    );
    intersection.observe(section);

    const resize = new ResizeObserver(() => {
      measure();
      kick();
    });
    resize.observe(section);
    resize.observe(sticky);

    measure();
    write(slideForProgress(clamp(-section.getBoundingClientRect().top / distance, 0, 1)));
    window.addEventListener("scroll", kick, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", kick);
      intersection.disconnect();
      resize.disconnect();
      section.removeAttribute("data-playing");
    };
  }, []);

  // Mouse parallax (mouse and trackpad only; off for reduced motion).
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const finePointer = window.matchMedia(FINE_POINTER_QUERY);
    const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);

    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;
    let rafId = 0;
    let lastTimestamp = 0;
    let visible = false;

    const tick = (timestamp: number) => {
      rafId = 0;
      const dt = lastTimestamp ? Math.min(timestamp - lastTimestamp, 100) : 16.667;
      lastTimestamp = timestamp;
      const k = 1 - Math.pow(1 - 0.08, dt / 16.667);
      x += (targetX - x) * k;
      y += (targetY - y) * k;
      const settled = Math.abs(targetX - x) < 5e-4 && Math.abs(targetY - y) < 5e-4;
      if (settled) {
        x = targetX;
        y = targetY;
      }
      section.style.setProperty("--mx", x.toFixed(4));
      section.style.setProperty("--my", y.toFixed(4));
      if (settled) {
        lastTimestamp = 0;
        return;
      }
      rafId = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" || !visible) return;
      if (!finePointer.matches || reducedMotion.matches) return;
      targetX = clamp((event.clientX / window.innerWidth) * 2 - 1, -1, 1);
      targetY = clamp((event.clientY / window.innerHeight) * 2 - 1, -1, 1);
      kick();
    };
    const recentre = () => {
      targetX = 0;
      targetY = 0;
      kick();
    };
    const onMouseOut = (event: MouseEvent) => {
      if (!event.relatedTarget) recentre();
    };

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) recentre();
    });
    intersection.observe(section);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseout", onMouseOut);
    window.addEventListener("blur", recentre);

    return () => {
      cancelAnimationFrame(rafId);
      intersection.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseout", onMouseOut);
      window.removeEventListener("blur", recentre);
    };
  }, []);

  /** Scrolls to the point where product `index` is held on screen. */
  const goTo = (index: number) => {
    const section = sectionRef.current;
    const sticky = stickyRef.current;
    if (!section || !sticky) return;
    const distance = section.offsetHeight - sticky.offsetHeight;
    const top = window.scrollY + section.getBoundingClientRect().top;
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    window.scrollTo({
      top: top + (distance * OFFSETS[index]) / LENGTH,
      behavior: reduced ? "auto" : "smooth",
    });
  };

  return (
    <section
      id="collections"
      ref={sectionRef}
      aria-label="AMK rice and spice collections"
      aria-roledescription="carousel"
      data-chapter={chapters[0].id}
      className={styles.section}
      style={
        {
          "--n": COUNT,
          "--len": LENGTH,
          "--tone": TONES[0].join(" "),
          ...Object.fromEntries(chapters.slice(1).map((_, c) => [`--c${c + 1}`, 0])),
        } as CSSProperties
      }
    >
      {/* Link targets for each collection's first product (e.g. #spices). */}
      {chapters.map((chapter, c) => (
        <span
          key={chapter.id}
          id={chapter.id}
          className={styles.anchor}
          style={{ "--at": OFFSETS[STARTS[c]] } as CSSProperties}
        />
      ))}

      <div ref={stickyRef} className={styles.sticky}>
        <div className={styles.background} aria-hidden="true">
          {chapters.map(({ id, Scene }, c) => (
            <div
              key={id}
              data-scene={id}
              data-reveal={c > 0 ? "" : undefined}
              data-hidden={c > 0 ? "" : undefined}
              className={styles.layer}
              style={
                {
                  "--c": c > 0 ? `var(--c${c})` : 1,
                  "--next-c": c + 1 < chapters.length ? `var(--c${c + 1})` : 0,
                } as CSSProperties
              }
            >
              <Scene />
              {c > 0 && <div className={styles.wave} />}
            </div>
          ))}
          <div className={styles.tone} />
          <div className={styles.veil} />
        </div>

        <div className={styles.frame}>
          {chapters.map((chapter, c) => (
            <div
              key={chapter.id}
              className={styles.chapter}
              style={{ "--accent": chapter.accent } as CSSProperties}
            >
              <header
                data-head={chapter.id}
                data-active={c === 0 ? "" : undefined}
                className={styles.head}
              >
                <p className={styles.kicker}>{chapter.kicker}</p>
                <h2 id={`${chapter.id}-title`} className={styles.title}>
                  {chapter.title}
                </h2>
              </header>

              <ol aria-labelledby={`${chapter.id}-title`} className={styles.slides}>
                {chapter.items.map((item, k) => {
                  const index = STARTS[c] + k;
                  return (
                    <li
                      key={item.id}
                      data-slide=""
                      data-active={index === 0 ? "" : undefined}
                      inert={index !== 0}
                      aria-roledescription="slide"
                      aria-label={`${k + 1} of ${chapter.items.length}`}
                      className={styles.slide}
                      style={
                        {
                          "--i": index,
                          "--ar": `${item.image.width} / ${item.image.height}`,
                        } as CSSProperties
                      }
                    >
                      <div className={styles.media}>
                        <div className={styles.glow} />
                        <div className={styles.pouch}>
                          <Image
                            src={item.image.src}
                            alt={item.alt}
                            width={item.image.width}
                            height={item.image.height}
                            sizes="(orientation: portrait) 60vw, 30vw"
                            unoptimized
                          />
                        </div>
                      </div>
                      <div className={styles.copy}>
                        <p className={styles.variety}>{item.label}</p>
                        <h3 className={styles.name}>{item.name}</h3>
                        <p className={styles.description}>{item.description}</p>
                        <p className={styles.origin}>{chapter.origin}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}

          <div className={styles.controls}>
            <p className={styles.counter} aria-hidden="true">
              <span data-counter="">01</span> /{" "}
              <span data-counter-total="">
                {String(chapters[0].items.length).padStart(2, "0")}
              </span>
            </p>
            <div className={styles.dotGroups}>
              {chapters.map((chapter, c) => (
                <nav
                  key={chapter.id}
                  data-dots={chapter.id}
                  data-active={c === 0 ? "" : undefined}
                  inert={c !== 0}
                  aria-label={chapter.navLabel}
                  className={styles.dots}
                  style={{ "--accent": chapter.accent } as CSSProperties}
                >
                  {chapter.items.map((item, k) => {
                    const index = STARTS[c] + k;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-dot=""
                        aria-current={index === 0 ? "true" : undefined}
                        aria-label={item.short}
                        title={item.short}
                        className={styles.dot}
                        onClick={() => goTo(index)}
                      />
                    );
                  })}
                </nav>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
