import type { ScrollVideoMedia, ScrollVideoProps } from "@/components/scroll-video";

/**
 * Settings for the scroll-controlled hero on the home page: two videos, both scrubbed by the
 * same scroll position, with the copy between them (landscape) or above them (portrait).
 *
 * Speed: each 8 s video is spread across `scrollLength` screens of scrolling, so a larger
 * value plays them more slowly. The section is `scrollLength + 1` screens tall.
 *
 * The files in /public/media are re-encodes of the originals in /source-assets/videos
 * (Food_product_commercial_video_…_bc3883e6.mp4 and Product_video_animation_of_bottles_
 * 6fcbfb8b.mp4) with a keyframe every 4 frames and no audio track, so seeking is fast in
 * both directions. The treacle frames are unchanged. In the range video the grey studio
 * background was replaced with the treacle video's light backdrop (scripts/relight-video.mjs);
 * the products, labels and colours are untouched.
 *
 * Landscape geometry, also used by the copy column in app/page.tsx: each video sits 4vw from
 * its screen edge, below the 4rem header, at most 0.88 × the remaining height tall, so the
 * space left between them is about 92vw − 99lvh + 4rem (and never under 20rem).
 */
const LANDSCAPE_HEIGHT = 0.88;
/** Keeps at least 20rem between the two videos on squarish screens. */
const LANDSCAPE_MAX_WIDTH = "calc((100cqw - 4vw - 20rem) / 2)";

/** AMK product range: jars, rice packs and bottles, with spices falling into the shot.
 *  Same size as the treacle video; its edges fade into the page the same way. */
const rangeVideo: ScrollVideoMedia = {
  src: "/media/amk-range-clean-720.mp4",
  smallSrc: "/media/amk-range-clean-540.mp4",
  poster: "/media/amk-range-clean-poster.jpg",
  posterAlt: "The AMK range of jars, rice packs and bottles on a studio table",
  aspectRatio: 720 / 1280,
  frameRate: 24,
  landscape: {
    inset: "4rem 0 0 4vw",
    x: 0,
    y: 0.5,
    scale: LANDSCAPE_HEIGHT,
    maxWidth: LANDSCAPE_MAX_WIDTH,
  },
  // Portrait: left half, under the copy, its table level with the bottle bases.
  portrait: {
    inset: "max(32%, 15.5rem) 50% calc(100lvh - 100svh) 0",
    x: 0.6,
    y: 0.85,
    scale: 0.94,
  },
};

/** AMK Original Kithul Treacle, 325 ml and 725 ml. */
const treacleVideo: ScrollVideoMedia = {
  src: "/media/amk-kithul-scroll-720.mp4",
  smallSrc: "/media/amk-kithul-scroll-540.mp4",
  poster: "/media/amk-kithul-poster.jpg",
  posterAlt: "AMK Original Kithul Treacle in 325 ml and 725 ml bottles with lilac caps",
  aspectRatio: 720 / 1280,
  frameRate: 24,
  landscape: {
    inset: "4rem 4vw 0 0",
    x: 1,
    y: 0.5,
    scale: LANDSCAPE_HEIGHT,
    maxWidth: LANDSCAPE_MAX_WIDTH,
  },
  // Kept clear of the mobile browser toolbar (lvh − svh) so the bottle bases are never hidden.
  // Portrait: right half, standing on the bottom edge.
  portrait: {
    inset: "max(32%, 15.5rem) 0 calc(100lvh - 100svh) 50%",
    x: 0.1,
    y: 1,
    scale: 1.08,
  },
};

export const showcase = {
  videos: [rangeVideo, treacleVideo],
  smallBreakpoint: 768,
  scrollLength: { landscape: 3.5, portrait: 3 },
  smoothing: 0.22,
  // Matches the studio backdrop of the treacle video (sampled from its edges).
  backdrop:
    "linear-gradient(180deg, #e9e8ed 0%, #edecf1 40%, #f1f0f5 70%, #f0eff4 100%)",
  feather: 8,
  // Mouse parallax (mouse/trackpad only; off on touch screens and for reduced motion).
  // Set to `false` to turn it off.
  pointer: { shift: 14, tilt: 4, textShift: 6, smoothing: 0.08 },
} satisfies Omit<ScrollVideoProps, "children">;
