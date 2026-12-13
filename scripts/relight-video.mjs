/**
 * Replaces the grey studio background of a 720×1280 product video with the light backdrop of
 * the treacle video, so it blends into the page. Products, labels and colours are kept:
 *  - background = low-saturation, mid-to-light pixels (slightly warm ones allowed when bright,
 *    for the lit tabletop), softly matted;
 *  - and only where such pixels connect to the frame edge, so enclosed light areas such as
 *    labels are never touched;
 *  - the background becomes the flat page colour; only contact shadows stay, as a soft tint.
 *
 * Usage (needs ffmpeg; set FFMPEG to its path if it is not on PATH):
 *   node scripts/relight-video.mjs <input.mp4> <output-lossless.mkv>
 * Then encode as in src/config/showcase.ts, e.g.
 *   ffmpeg -i out.mkv -vf "scale=out_color_matrix=bt601:out_range=tv,format=yuv420p"
 *     -c:v libx264 -preset slow -crf 25 -profile:v high -g 4 -keyint_min 4 -sc_threshold 0
 *     -bf 0 -movflags +faststart -an -colorspace smpte170m -color_primaries bt709
 *     -color_trc iec61966-2-1 -color_range tv amk-range-clean-720.mp4
 * (the colour tags match the treacle video, so browsers decode both backgrounds alike).
 */
import { spawn } from "node:child_process";

const FF = process.env.FFMPEG || "ffmpeg";
const W = 720, H = 1280;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Page backdrop behind the treacle video, top → bottom (sampled earlier).
const TOP = [233, 232, 237], BOTTOM = [240, 239, 244];

function boxBlur(src, dst, tmp, r) {
  // separable box blur on a single-channel Float32Array
  for (let y = 0; y < H; y++) {
    let acc = 0; const row = y * W;
    for (let x = -r; x <= r; x++) acc += src[row + Math.min(W - 1, Math.max(0, x))];
    for (let x = 0; x < W; x++) {
      tmp[row + x] = acc / (2 * r + 1);
      acc += src[row + Math.min(W - 1, x + r + 1)] - src[row + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < W; x++) {
    let acc = 0;
    for (let y = -r; y <= r; y++) acc += tmp[Math.min(H - 1, Math.max(0, y)) * W + x];
    for (let y = 0; y < H; y++) {
      dst[y * W + x] = acc / (2 * r + 1);
      acc += tmp[Math.min(H - 1, y + r + 1) * W + x] - tmp[Math.max(0, y - r) * W + x];
    }
  }
}

const N = W * H;
const reach = new Uint8Array(N), queue = new Int32Array(N);
const sat = new Float32Array(N), lum = new Float32Array(N), satB = new Float32Array(N), lumB = new Float32Array(N), tmp = new Float32Array(N), wMap = new Float32Array(N), wB = new Float32Array(N);

function relight(buf, opts = {}) {
  const { s0 = 0.045, s1 = 0.11, s0b = 0.09, s1b = 0.17, lb0 = 185, lb1 = 215, l0 = 60, l1 = 100, link = 0.35, debug = false } = opts;
  for (let i = 0, p = 0; i < N; i++, p += 3) {
    const r = buf[p], g = buf[p + 1], b = buf[p + 2];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    sat[i] = mx ? (mx - mn) / mx : 0;
    lum[i] = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  boxBlur(sat, satB, tmp, 2);
  boxBlur(lum, lumB, tmp, 2);
  for (let i = 0; i < N; i++) {
    // Brighter pixels may be a little warmer (the lit tabletop) and still count as background.
    const b = smooth(lb0, lb1, lumB[i]);
    const a0 = s0 + (s0b - s0) * b, a1 = s1 + (s1b - s1) * b;
    wMap[i] = (1 - smooth(a0, a1, satB[i])) * smooth(l0, l1, lumB[i]);
  }
  // Background must connect to the frame edge: enclosed light areas (labels) are kept.
  reach.fill(0);
  let head = 0, tail = 0;
  const push = (i) => { if (!reach[i] && wMap[i] > link) { reach[i] = 1; queue[tail++] = i; } };
  for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x); }
  for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
  while (head < tail) {
    const i = queue[head++], x = i % W;
    if (x > 0) push(i - 1);
    if (x < W - 1) push(i + 1);
    if (i >= W) push(i - W);
    if (i < N - W) push(i + W);
  }
  for (let i = 0; i < N; i++) tmp[i] = reach[i];
  boxBlur(tmp, satB, lumB, 2); // reuse buffers: grown reach mask for soft edges
  for (let i = 0; i < N; i++) wMap[i] = satB[i] > 0 ? wMap[i] * Math.min(1, satB[i] * 2.5) : 0;
  boxBlur(wMap, wB, tmp, 1); // soften the matte edge a touch
  for (let y = 0, i = 0, p = 0; y < H; y++) {
    const t = y / (H - 1);
    const P0 = TOP[0] + (BOTTOM[0] - TOP[0]) * t, P1 = TOP[1] + (BOTTOM[1] - TOP[1]) * t, P2 = TOP[2] + (BOTTOM[2] - TOP[2]) * t;
    for (let x = 0; x < W; x++, i++, p += 3) {
      const w = Math.min(wB[i], wMap[i] + 0.15); // do not let blur bleed into solid product pixels
      if (debug) { const v = w * 255; buf[p] = buf[p + 1] = buf[p + 2] = v; continue; }
      if (w <= 0) continue;
      // Flat page colour; only real contact shadows (darker than the floor's own falloff) stay,
      // as a soft tint, so the products still sit on something.
      const k = 1 - 0.28 * smooth(135, 75, lum[i]);
      buf[p] = buf[p] * (1 - w) + Math.min(255, P0 * k) * w;
      buf[p + 1] = buf[p + 1] * (1 - w) + Math.min(255, P1 * k) * w;
      buf[p + 2] = buf[p + 2] * (1 - w) + Math.min(255, P2 * k) * w;
    }
  }
  return buf;
}

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error("Usage: node scripts/relight-video.mjs <input.mp4> <output-lossless.mkv>");
  process.exit(1);
}
const FRAME = W * H * 3;
const dec = spawn(FF, ["-nostdin", "-v", "error", "-i", input, "-vf", `scale=${W}:${H}`, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]);
const enc = spawn(FF, ["-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", `${W}x${H}`, "-r", "24", "-i", "-", "-c:v", "libx264rgb", "-crf", "0", "-preset", "ultrafast", output]);
let pending = Buffer.alloc(0);
let frames = 0;
dec.stdout.on("data", (chunk) => {
  pending = Buffer.concat([pending, chunk]);
  while (pending.length >= FRAME) {
    const frame = Buffer.from(pending.subarray(0, FRAME));
    pending = pending.subarray(FRAME);
    relight(frame);
    frames++;
    if (!enc.stdin.write(frame)) {
      dec.stdout.pause();
      enc.stdin.once("drain", () => dec.stdout.resume());
    }
  }
});
dec.on("close", () => enc.stdin.end());
enc.on("close", (code) => {
  console.log(`${frames} frames → ${output}`);
  process.exit(code ?? 1);
});
