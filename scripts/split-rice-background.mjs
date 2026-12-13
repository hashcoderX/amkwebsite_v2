/**
 * Splits the animated rice-field background (source-assets/product svg/
 * amk-rice-animated-background.svg) into layers that browsers can animate cheaply.
 *
 * In the original, a few small parts move (20 swaying rice stalks, 36 drifting grains, the sun
 * pulsing), but an SVG shown as an image is redrawn in full on every animation frame. Split
 * up, the still parts are drawn once and each moving part is its own element animated with
 * CSS transform / opacity, which the GPU does without redrawing anything. Shapes, colours,
 * positions and timings are copied from the original.
 *
 * Writes:
 *   public/images/rice/rice-field-hills.svg   the three hills (still)
 *   public/images/rice/rice-plant.svg         one rice stalk (the original's #plant)
 *   src/components/product-tour/rice-field-layout.ts   sky, sun, stalk and grain data
 *
 * Usage: node scripts/split-rice-background.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";

const SRC = "source-assets/product svg/amk-rice-animated-background.svg";
const svg = readFileSync(SRC, "utf8");

const VIEW_W = 1600;
const VIEW_H = 900;
if (!svg.includes(`viewBox="0 0 ${VIEW_W} ${VIEW_H}"`)) throw new Error("Unexpected viewBox");

const body = svg.slice(svg.indexOf("</style>") + "</style>".length, svg.lastIndexOf("</svg>"));
const items = body.match(
  /<rect[^>]*\/>|<circle[\s\S]*?<\/circle>|<path[^>]*\/>|<g class="moving"[\s\S]*?<\/g><\/g>|<g transform="translate[\s\S]*?<\/g><\/g>/g,
);
if (!items || items.join("") !== body) throw new Error("Unexpected layer structure");

const attr = (s, name) => {
  const m = s.match(new RegExp(`\\b${name}="([^"]*)"`));
  if (!m) throw new Error(`Missing ${name} in ${s.slice(0, 80)}`);
  return m[1];
};
const seconds = (v) => Number.parseFloat(v.replace("s", ""));

// --- sky (a vertical gradient) ---
const sky = svg.match(/<linearGradient id="sky"[^>]*>([\s\S]*?)<\/linearGradient>/)[1];
const skyStops = [...sky.matchAll(/<stop([^>]*)\/>/g)].map((m) => ({
  color: attr(m[1], "stop-color"),
  offset: /offset="([^"]*)"/.test(m[1]) ? Number(attr(m[1], "offset")) : 0,
}));

// --- sun: radial gradient circle whose opacity pulses ---
const circle = items.find((s) => s.startsWith("<circle"));
const sunGradient = svg.match(/<radialGradient id="sun"[^>]*>([\s\S]*?)<\/radialGradient>/)[1];
const sunStops = [...sunGradient.matchAll(/<stop([^>]*)\/>/g)].map((m) => ({
  color: attr(m[1], "stop-color"),
  opacity: /stop-opacity="([^"]*)"/.test(m[1]) ? Number(attr(m[1], "stop-opacity")) : 1,
}));
const sun = {
  cx: Number(attr(circle, "cx")),
  cy: Number(attr(circle, "cy")),
  r: Number(attr(circle, "r")),
  opacity: attr(circle, "values").split(";").map(Number),
  duration: seconds(attr(circle, "dur")),
  inner: sunStops[0],
  outer: sunStops[sunStops.length - 1],
};

// --- hills: still SVG ---
const hillGradient = svg.match(/<linearGradient id="hill"[\s\S]*?<\/linearGradient>/)[0];
const hills = items.filter((s) => s.startsWith("<path")).join("");
writeFileSync(
  "public/images/rice/rice-field-hills.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEW_W} ${VIEW_H}" preserveAspectRatio="none"><defs>${hillGradient}</defs>${hills}</svg>\n`,
);

// --- one rice stalk ---
const plantDef = svg.match(/<g id="plant">([\s\S]*?)<\/g>/)[1];
// Generous bounds around the stalk (stems, leaves, grain head) in its own units; base at 0,0.
const PLANT_BOX = { x: -72, y: -252, w: 146, h: 256 };
writeFileSync(
  "public/images/rice/rice-plant.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${PLANT_BOX.x} ${PLANT_BOX.y} ${PLANT_BOX.w} ${PLANT_BOX.h}">${plantDef}</svg>\n`,
);

const plants = items
  .filter((s) => s.startsWith("<g transform"))
  .map((s) => {
    const [, x, y, scale] = s.match(/translate\(([\d.-]+) ([\d.-]+)\) scale\(([\d.]+)\)/);
    const angles = attr(s, "values").split(";").map(Number);
    if (angles.join() !== "-5,5,-5") throw new Error("Unexpected sway");
    return { x: +x, y: +y, scale: +scale, duration: seconds(attr(s, "dur")), delay: seconds(attr(s, "begin")) };
  });

const grains = items
  .filter((s) => s.startsWith("<g class"))
  .map((s) => {
    const [, x, y] = s.match(/translate\(([\d.-]+) ([\d.-]+)\)/);
    if (attr(s, "values") !== "0 0;25 -55;0 0") throw new Error("Unexpected drift");
    return {
      x: +x,
      y: +y,
      rx: Number(attr(s, "rx")),
      ry: Number(attr(s, "ry")),
      duration: seconds(attr(s, "dur")),
      delay: seconds(attr(s, "begin")),
    };
  });
const grainStyle = items.find((s) => s.startsWith("<g class"));

const layout = {
  view: { width: VIEW_W, height: VIEW_H },
  skyStops,
  sun,
  plantBox: PLANT_BOX,
  sway: 5,
  plants,
  grain: {
    fill: attr(grainStyle.replace(/<animateTransform[^>]*\/>/, ""), "fill"),
    opacity: Number(attr(grainStyle.replace(/<animateTransform[^>]*\/>/, ""), "opacity")),
    rotate: Number(grainStyle.match(/rotate\(([\d.-]+)\)/)[1]),
    drift: { x: 25, y: -55 },
  },
  grains,
};

writeFileSync(
  "src/components/product-tour/rice-field-layout.ts",
  `// Generated by scripts/split-rice-background.mjs from\n// ${SRC}. Do not edit by hand.\n\nexport const riceField = ${JSON.stringify(layout, null, 2)} as const;\n`,
);

console.log(`sky ${skyStops.length} stops, sun, ${hills.match(/<path/g).length} hills, ${plants.length} stalks, ${grains.length} grains`);
