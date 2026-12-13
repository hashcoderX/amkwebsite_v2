/**
 * Cuts single products out of the transparent product sheets in source-assets/product svg/.
 *
 * Each sheet is a group photo on a transparent background (the coloured glow seen in some
 * viewers is colour stored in fully transparent pixels). For each sheet this:
 *   1. finds every product's solid core (alpha > 240), so products whose soft edges touch
 *      still come apart, and orders them by row, then left to right;
 *   2. grows each core back out over its own soft edge pixels (nearest core wins);
 *   3. replaces the colour of semi-transparent edge pixels with the product's own nearby
 *      colour, so no glow tint fringes the cut-out;
 *   4. writes a trimmed WebP (at most 720 px tall) per product.
 *
 * Writes public/images/catalogue/<id>.webp and src/content/catalogue-images.ts (sizes).
 * The rice and spice pouches are cut by their own scripts for the product tour.
 *
 * Usage: node scripts/cut-product-sheets.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const DIR = "source-assets/product svg/";
const OUT = "public/images/catalogue";
const MAX_HEIGHT = 720;

/** Product ids per sheet, in reading order (top row first, left to right). */
const sheets = {
  "AMK Kithul Treacle and Jaggery Collection.png": [
    "kithul-treacle-725ml",
    "kithul-treacle-325ml",
    "kithul-jaggery",
    "jaggery-cubes",
    "sesame-rolls",
    "sesame-balls",
  ],
  "AMK Sri Lankan Condiment Collection.png": [
    "brinjal-moju",
    "lunumiris",
    "mango-chutney",
    "tempered-banana-blossom",
    "chinese-chillie-paste",
  ],
  "AMK Sri Lankan Sambol Mix Jars.png": ["katta-sambol-mix", "seeni-sambol-mix"],
  // The "Condiment Jar Collection" sheet shows the same nine jars; this one is larger.
  "AMK Sri Lankan Relish Jar Collection.png": [
    "brinjal-sprats",
    "ambulthiyal",
    "thalapath-fish-curry",
    "mix-badun",
    "fried-sprats",
    "fried-katta",
    "fried-thalapath",
    "isso-baduma",
    "sprats-badun",
  ],
  "AMK Sri Lankan Brined Delights Collection.png": [
    "jak-in-brine",
    "veralu-in-brine",
    "kohila-in-brine",
    "dambala-in-brine",
    "innala-in-brine",
    "ambarella-in-brine",
    "breadfruit-in-brine",
    "drumstick-in-brine",
    "polos-maluma-in-brine",
    "kos-maluma-in-brine",
    "polos-in-brine",
    "jak-seeds-in-brine",
    "banana-blossom-in-brine",
  ],
  "amk-pickle-collection.png": ["malay-pickle", "lime-pickle"],
};

const CORE_ALPHA = 240;
const EDGE_ALPHA = 8;
const MIN_AREA = 3000;
const GROW = 6;

mkdirSync(OUT, { recursive: true });
const manifest = {};

for (const [file, ids] of Object.entries(sheets)) {
  const { data, info } = await sharp(DIR + file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, N = W * H;
  const alpha = (i) => data[i * 4 + 3];
  const neighbours = (i) => {
    const x = i % W;
    return [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i >= W ? i - W : -1, i < N - W ? i + W : -1];
  };

  // 1. solid cores
  const label = new Int32Array(N).fill(-1);
  const queue = new Int32Array(N);
  let cores = [];
  for (let s = 0; s < N; s++) {
    if (alpha(s) <= CORE_ALPHA || label[s] >= 0) continue;
    const id = cores.length;
    let head = 0, tail = 0, x0 = W, y0 = H, x1 = 0, y1 = 0;
    label[s] = id;
    queue[tail++] = s;
    while (head < tail) {
      const i = queue[head++], x = i % W, y = (i / W) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (const j of neighbours(i)) if (j >= 0 && alpha(j) > CORE_ALPHA && label[j] < 0) { label[j] = id; queue[tail++] = j; }
    }
    cores.push({ id, area: tail, x0, y0, x1, y1 });
  }
  // Specks become unlabelled again; real products are kept.
  const keep = new Set(cores.filter((c) => c.area >= MIN_AREA).map((c) => c.id));
  for (let i = 0; i < N; i++) if (label[i] >= 0 && !keep.has(label[i])) label[i] = -1;
  cores = cores.filter((c) => keep.has(c.id));
  if (cores.length !== ids.length) throw new Error(`${file}: found ${cores.length} products, expected ${ids.length}`);

  // 2. grow over soft edges, breadth first from every core at once (nearest core wins)
  let frontier = [];
  for (let i = 0; i < N; i++) if (label[i] >= 0) frontier.push(i);
  for (let step = 0; step < GROW && frontier.length; step++) {
    const next = [];
    for (const i of frontier)
      for (const j of neighbours(i))
        if (j >= 0 && label[j] < 0 && alpha(j) > EDGE_ALPHA) { label[j] = label[i]; next.push(j); }
    frontier = next;
  }

  // reading order: top row, then bottom row; left to right within a row
  const ordered = [...cores].sort((a, b) => (Number(a.y0 > H * 0.45) - Number(b.y0 > H * 0.45)) || a.x0 - b.x0);

  for (let k = 0; k < ordered.length; k++) {
    const core = ordered[k];
    const pad = GROW + 2;
    const left = Math.max(0, core.x0 - pad), top = Math.max(0, core.y0 - pad);
    const width = Math.min(W, core.x1 + pad + 1) - left, height = Math.min(H, core.y1 + pad + 1) - top;
    const rgba = Buffer.alloc(width * height * 4);
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const i = (top + y) * W + left + x, o = (y * width + x) * 4;
        if (label[i] !== core.id) continue;
        let a = alpha(i);
        let r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2];
        // 3. soft edge: borrow the colour of solid pixels of the same product nearby
        if (a < 250) {
          let sr = 0, sg = 0, sb = 0, n = 0;
          for (let dy = -3; dy <= 3; dy++)
            for (let dx = -3; dx <= 3; dx++) {
              const xx = left + x + dx, yy = top + y + dy;
              if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
              const j = yy * W + xx;
              if (label[j] === core.id && alpha(j) >= 250) { sr += data[j * 4]; sg += data[j * 4 + 1]; sb += data[j * 4 + 2]; n++; }
            }
          if (n) { r = sr / n; g = sg / n; b = sb / n; } else a = Math.min(a, 40);
        }
        rgba[o] = r; rgba[o + 1] = g; rgba[o + 2] = b; rgba[o + 3] = a;
      }
    // 4. trim and save
    const out = sharp(rgba, { raw: { width, height, channels: 4 } });
    const trimmed = await out.png().toBuffer().then((buf) => sharp(buf).trim({ threshold: 0 }).toBuffer({ resolveWithObject: true }));
    let img = sharp(trimmed.data);
    let { width: w, height: h } = trimmed.info;
    if (h > MAX_HEIGHT) {
      w = Math.round((w * MAX_HEIGHT) / h);
      h = MAX_HEIGHT;
      img = img.resize({ height: MAX_HEIGHT });
    }
    const id = ordered.length === ids.length ? ids[k] : `${file}-${k}`;
    await img.webp({ quality: 86, alphaQuality: 100, effort: 6 }).toFile(`${OUT}/${id}.webp`);
    manifest[id] = { src: `/images/catalogue/${id}.webp`, width: w, height: h };
    console.log(`${id.padEnd(26)} ${w}x${h}`);
  }
}

writeFileSync(
  "src/content/catalogue-images.ts",
  `// Generated by scripts/cut-product-sheets.mjs. Do not edit by hand.\n\nexport const catalogueImages = ${JSON.stringify(manifest, null, 2)} as const;\n\nexport type CatalogueImageId = keyof typeof catalogueImages;\n`,
);
console.log(`${Object.keys(manifest).length} products`);
