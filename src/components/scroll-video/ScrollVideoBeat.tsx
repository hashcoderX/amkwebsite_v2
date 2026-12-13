import type { CSSProperties, ReactNode } from "react";
import styles from "./scroll-video.module.css";

export interface ScrollVideoBeatProps {
  /** Scroll progress (0–1) at which the content is fully shown. 0 = shown from the start. */
  from: number;
  /** Scroll progress (0–1) after which it fades out. 1 = stays to the end. */
  to: number;
  /** Length of the fade in and out, as a fraction of the section's scroll (default 0.06). */
  fade?: number;
  /** Distance the content drifts while fading, as a CSS length (default 1.5rem). */
  shift?: string;
  className?: string;
  children: ReactNode;
}

/**
 * Overlay content for `ScrollVideo` that appears between two points of the scroll.
 * Opacity and drift are computed in CSS from `--sv-progress`, so scrolling causes no
 * React re-renders. While hidden it is made inert, so its links cannot be focused or clicked.
 */
export function ScrollVideoBeat({
  from,
  to,
  fade = 0.06,
  shift = "1.5rem",
  className,
  children,
}: ScrollVideoBeatProps) {
  // Beats that start at 0 or end at 1 do not fade at that edge.
  const start = from <= 0 ? -1 : from - fade;
  const end = to >= 1 ? 2 : to + fade;
  const style = {
    "--b-from": start,
    "--b-to": end,
    "--b-mid": (Math.max(from, 0) + Math.min(to, 1)) / 2,
    "--b-fade": fade,
    "--b-shift": shift,
  } as CSSProperties;

  return (
    <div
      className={[styles.beat, className].filter(Boolean).join(" ")}
      style={style}
      data-sv-beat=""
      data-from={start}
      data-to={end}
    >
      {children}
    </div>
  );
}
