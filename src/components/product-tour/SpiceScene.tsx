import type { CSSProperties } from "react";
import { spiceScene } from "./spice-scene-layout";
import styles from "./product-tour.module.css";

const { view, glowStops, light, rings, shapes, drift, spices } = spiceScene;

/** `n` units of the original 1600 × 900 artwork, as a CSS length. */
const u = (n: number) => `calc(${n} * var(--u))`;
/** A point of the artwork as a share of the scene box. */
const px = (x: number) => `${(x / view.width) * 100}%`;
const py = (y: number) => `${(y / view.height) * 100}%`;

/**
 * The animated spice scene from amk-spices-background.svg, rebuilt as layers: the warm glow
 * (CSS), two faint rings (one still image) and 42 floating cinnamon sticks, cardamom pods,
 * cloves and peppercorns, each a still image drifting with a CSS transform animation on the
 * original's timings, so nothing is redrawn while they move.
 *
 * Spices keep the artwork's proportions but are placed by share of the box, so on any screen
 * shape they frame the edges the way the 16 : 9 original does.
 */
export function SpiceScene() {
  return (
    <div
      className={styles.spiceScene}
      style={
        {
          "--glow-stops": glowStops.map((s) => `${s.color} ${s.offset * 100}%`).join(", "),
        } as CSSProperties
      }
    >
      <div
        className={styles.spiceLight}
        style={{
          left: px(light.cx - light.rx),
          top: py(light.cy - light.ry),
          width: px(light.rx * 2),
          height: py(light.ry * 2),
          background: light.fill,
          opacity: light.opacity,
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- still SVG layer, no optimisation needed */}
      <img
        src="/images/spices/spice-rings.svg"
        alt=""
        className={styles.spiceRings}
        style={{ left: px(rings.cx), top: py(rings.cy), width: u(rings.size), height: u(rings.size) }}
      />
      {spices.map((spice, index) => {
        const box = shapes[spice.kind];
        return (
          <span
            key={index}
            className={styles.spiceFloat}
            style={
              {
                left: px(spice.x),
                top: py(spice.y),
                opacity: spice.opacity,
                "--dx": u(drift.x),
                "--dy": u(drift.y),
                animationDuration: `${spice.duration}s`,
                animationDelay: `${spice.delay}s`,
              } as CSSProperties
            }
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- four shared SVGs, 42 copies */}
            <img
              src={`/images/spices/spice-${spice.kind}.svg`}
              alt=""
              className={styles.spice}
              style={{
                left: u(box.x),
                top: u(box.y),
                width: u(box.w),
                height: u(box.h),
                transformOrigin: `${(-box.x / box.w) * 100}% ${(-box.y / box.h) * 100}%`,
                transform: `rotate(${spice.rotate}deg) scale(${spice.scale})`,
              }}
            />
          </span>
        );
      })}
    </div>
  );
}
