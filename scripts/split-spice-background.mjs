/**
 * Splits the animated spice background (source-assets/product svg/amk-spices-background.svg)
 * into layers that browsers can animate cheaply, like scripts/split-rice-background.mjs.
 *
 * The original floats 42 spices (cinnamon sticks, cardamom pods, cloves, peppercorns) around a
 * warm radial glow with SMIL, which makes the browser redraw the whole picture on every frame.
 * Split up, the glow is CSS, the rings are one still image, and each spice is a small still
 * image moved with a CSS transform animation, which the GPU does without redrawing anything.
 * Shapes, colours, positions, opacities and timings are copied from the original.
 *
 * Writes:
 *   public/images/spices/spice-rings.svg              the two faint rings (still)
 *   public/images/spices/spice-<kind>.svg             one image per spice shape
 *   src/components/product-tour/spice-scene-layout.ts glow colours and every spice's placement
 *
 * Usage: node scripts/split-spice-background.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";

const SRC = "source-assets/product svg/amk-spices-background.svg";
const svg = readFileSync(SRC, "utf8");

const VIEW_W = 1600;
const VIEW_H = 900;
if (!svg.includes(`viewBox="0 0 ${VIEW_W} ${VIEW_H}"`)) throw new Error("Unexpected viewBox");

const attr = (s, name) => {
  const m = s.match(new RegExp(`\\b${name}="([^"]*)"`));
  if (!m) throw new Error(`Missing ${name} in ${s.slice(0, 80)}`);
  return m[1];
};
const defsOf = (id) => {
  const m = svg.match(new RegExp(`<(radialGradient|linearGradient|g) id="${id}"[\\s\\S]*?</\\1>`));
  if (!m) throw new Error(`Missing #${id}`);
  return m[0];
};

// --- the floating spices ---
const FLOAT =
  /<g transform="translate\(([-\d.]+) ([-\d.]+)\)" opacity="([\d.]+)"><g><animateTransform attributeName="transform" type="translate" values="([^"]+)" dur="([\d.]+)s" begin="([-\d.]+)s" repeatCount="indefinite"\/><g transform="rotate\(([-\d.]+)\) scale\(([\d.]+)\)">(.*?)<\/g><\/g><\/g>/g;
const floats = [...svg.matchAll(FLOAT)];

// Each shape, drawn around its own origin like the original's <use>, with bounds that leave
// room for strokes. `x`, `y` is the top-left of the box relative to that origin.
const PEPPER = '<circle r="10" fill="url(#p)"/><path d="M-5 -3L3 -6M-4 4L5 2" stroke="#ad9380" opacity=".5"/>';
const shapes = {
  stick: { use: '<use href="#stick" x="-75" y="-12"/>', defs: ["c", "stick"], box: { x: -76, y: -13, w: 152, h: 27 } },
  pod: { use: '<use href="#pod"/>', defs: ["pod"], box: { x: -27, y: -16, w: 54, h: 31 } },
  clove: { use: '<use href="#clove"/>', defs: ["clove"], box: { x: -10, y: -18, w: 20, h: 57 } },
  pepper: { use: PEPPER, defs: ["p"], box: { x: -11, y: -11, w: 22, h: 22 } },
};

for (const [kind, shape] of Object.entries(shapes)) {
  const { x, y, w, h } = shape.box;
  writeFileSync(
    `public/images/spices/spice-${kind}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}"><defs>${shape.defs.map(defsOf).join("")}</defs>${shape.use}</svg>\n`,
  );
}

const drift = floats[0]?.[4];
const spices = floats.map((m) => {
  const [, x, y, opacity, values, dur, begin, rotate, scale, inner] = m;
  if (values !== drift) throw new Error("Spices drift along different paths");
  const kind = Object.keys(shapes).find((k) => shapes[k].use === inner);
  if (!kind) throw new Error(`Unknown spice: ${inner}`);
  return { kind, x: +x, y: +y, opacity: +opacity, rotate: +rotate, scale: +scale, duration: +dur, delay: +begin };
});
const [dx, dy] = drift.split(";")[1].trim().split(/\s+/).map(Number);
if (drift.replace(/\s+/g, "") !== `00;${dx}${dy};00`) throw new Error(`Unexpected drift ${drift}`);

// --- what is left must be the still backdrop: glow rect, light ellipse, two rings ---
let rest = svg.slice(svg.indexOf("</defs>") + "</defs>".length, svg.lastIndexOf("</svg>"));
for (const m of floats) rest = rest.replace(m[0], "");
const STILL =
  /^<rect width="1600" height="900" fill="url\(#bg\)"\/>(<ellipse[^>]*\/>)(<g fill="none"[^>]*>(?:<circle[^>]*\/>){2}<\/g>)\s*$/;
const still = rest.match(STILL);
if (!still) throw new Error(`Unexpected backdrop: ${rest.slice(0, 200)}`);
const [, ellipse, rings] = still;

// Radial gradient over the whole 1600 × 900 picture (SVG's default bounding-box units).
const glowStops = [...defsOf("bg").matchAll(/<stop([^>]*)\/>/g)].map((m) => ({
  color: attr(m[1], "stop-color"),
  offset: /offset="([^"]*)"/.test(m[1]) ? Number(attr(m[1], "offset")) : 0,
}));

const circles = [...rings.matchAll(/<circle([^>]*)\/>/g)].map((m) => m[1]);
const ringCenter = { x: Number(attr(circles[0], "cx")), y: Number(attr(circles[0], "cy")) };
const ringR = Math.max(...circles.map((c) => Number(attr(c, "r"))));
const RING_BOX = Math.ceil(ringR + 2);
writeFileSync(
  "public/images/spices/spice-rings.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${ringCenter.x - RING_BOX} ${ringCenter.y - RING_BOX} ${RING_BOX * 2} ${RING_BOX * 2}">${rings}</svg>\n`,
);

const layout = {
  view: { width: VIEW_W, height: VIEW_H },
  glowStops,
  light: {
    cx: Number(attr(ellipse, "cx")),
    cy: Number(attr(ellipse, "cy")),
    rx: Number(attr(ellipse, "rx")),
    ry: Number(attr(ellipse, "ry")),
    fill: attr(ellipse, "fill"),
    opacity: Number(attr(ellipse, "opacity")),
  },
  rings: { cx: ringCenter.x, cy: ringCenter.y, size: RING_BOX * 2 },
  shapes: Object.fromEntries(Object.entries(shapes).map(([k, s]) => [k, s.box])),
  drift: { x: dx, y: dy },
  spices,
};

writeFileSync(
  "src/components/product-tour/spice-scene-layout.ts",
  `// Generated by scripts/split-spice-background.mjs from\n// ${SRC}. Do not edit by hand.\n\nexport const spiceScene = ${JSON.stringify(layout, null, 2)} as const;\n`,
);

const counts = spices.reduce((acc, s) => ({ ...acc, [s.kind]: (acc[s.kind] ?? 0) + 1 }), {});
console.log(`glow ${glowStops.length} stops, light, ${circles.length} rings, spices`, counts);
