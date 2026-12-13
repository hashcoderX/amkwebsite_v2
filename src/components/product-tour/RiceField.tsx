import type { CSSProperties } from "react";
import { riceField } from "./rice-field-layout";
import styles from "./product-tour.module.css";

const { view, skyStops, sun, plantBox, plants, grain, grains } = riceField;

/** `n` units of the original 1600 × 900 artwork, as a CSS length (the scene is a container). */
const u = (n: number) => `calc(${n} * var(--u))`;

/**
 * The animated rice-field scene from amk-rice-animated-background.svg, rebuilt as layers:
 * sky, sun, hills and every stalk and grain. Still parts are drawn once; the stalks' sway, the
 * grains' drift and the sun's pulse are CSS transform / opacity animations with the original
 * timings, which run on the GPU without redrawing. Covers its box like the original
 * (`slice`), anchored to the bottom so the stalks always stand on the edge.
 */
export function RiceField() {
  const sky = `linear-gradient(180deg, ${skyStops
    .map((stop) => `${stop.color} ${stop.offset * 100}%`)
    .join(", ")})`;

  return (
    <div
      className={styles.scene}
      style={
        { "--view-w": view.width, "--sway": riceField.sway, background: sky } as CSSProperties
      }
    >
      <div
        className={styles.sun}
        style={
          {
            left: u(sun.cx - sun.r),
            top: u(sun.cy - sun.r),
            width: u(sun.r * 2),
            height: u(sun.r * 2),
            background: `radial-gradient(closest-side, ${sun.inner.color}, color-mix(in srgb, ${sun.outer.color} ${sun.outer.opacity * 100}%, transparent))`,
            "--from": sun.opacity[0],
            "--to": sun.opacity[1],
            animationDuration: `${sun.duration}s`,
          } as CSSProperties
        }
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- still SVG layer, no optimisation needed */}
      <img src="/images/rice/rice-field-hills.svg" alt="" className={styles.hills} />
      {plants.map((plant, index) => (
        // eslint-disable-next-line @next/next/no-img-element -- one shared SVG, 20 copies
        <img
          key={`p${index}`}
          src="/images/rice/rice-plant.svg"
          alt=""
          className={styles.plant}
          style={
            {
              left: u(plant.x + plantBox.x * plant.scale),
              top: u(plant.y + plantBox.y * plant.scale),
              width: u(plantBox.w * plant.scale),
              height: u(plantBox.h * plant.scale),
              transformOrigin: `${(-plantBox.x / plantBox.w) * 100}% ${(-plantBox.y / plantBox.h) * 100}%`,
              animationDuration: `${plant.duration}s`,
              animationDelay: `${plant.delay}s`,
            } as CSSProperties
          }
        />
      ))}
      {grains.map((g, index) => (
        <span
          key={`g${index}`}
          className={styles.grainPath}
          style={
            {
              left: u(g.x),
              top: u(g.y),
              "--dx": u(grain.drift.x),
              "--dy": u(grain.drift.y),
              animationDuration: `${g.duration}s`,
              animationDelay: `${g.delay}s`,
            } as CSSProperties
          }
        >
          <span
            className={styles.grain}
            style={{
              left: u(-g.rx),
              top: u(-g.ry),
              width: u(g.rx * 2),
              height: u(g.ry * 2),
              background: grain.fill,
              opacity: grain.opacity,
              transform: `rotate(${grain.rotate}deg)`,
            }}
          />
        </span>
      ))}
    </div>
  );
}
